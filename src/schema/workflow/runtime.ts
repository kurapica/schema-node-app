import { getPropertiesBySchemaKind, NodeType, ValueType, getNodeType, NS_SYSTEM_OBJECT, getProperty, Relations, RelationType, SCHEMA_KIND_NODE_FUNC_ARG, Display, _LS, FUNC_RETURN, setPropertyValue, splitString, getPropertyValue } from "schema-node-core";

import { FunArgsType, type INodeType, type IProperty, type IRelation, type IRelationProvider, type IValueTypeAccess, type RelationSchema, type Entry, type IValueAccess, type IPropertyProvider } from "schema-node-core";
import type { WorkflowNodeSchema, WorkflowSchema } from "./type";

import { SCHEMA_KIND_NODE_WORKFLOW, SCHEMA_KIND_NODE_WORKFLOW_NODE, WORKFLOW_KIND_WORKFLOW } from "../../utils/constant";

/** The runtime type of a complete workflow definition. */
export class WorkflowType extends NodeType {
  private _payloadType?: IValueTypeAccess;
  private _args?: FunArgsType;
  private _workflowSchema?: WorkflowSchema;

  /** Return value type (resolved at load time). */
  get payloadType(): IValueTypeAccess | undefined { return this._payloadType; }

  /** Argument definitions. */
  get args(): FunArgsType { return this._args! }

  /** Whether the workflow has workflow step */
  get isForkable(): boolean { return !!this._workflowSchema?.steps?.find(s => s.fork) }

  override loadProperties(): IProperty[] {
    this._workflowSchema = getPropertyValue<WorkflowSchema>(this.getNodeSchema(), "workflow");
    return this._workflowSchema ? Array.from(getPropertiesBySchemaKind(this._workflowSchema, SCHEMA_KIND_NODE_WORKFLOW)) : [];
  }

  override async load(threadId?: string) {
    
    // Load argument types
    this._args = new FunArgsType(this._workflowSchema?.args ?? []);
    await this._args.load(this.generics, this.genericParams, threadId);

     // Resolve return type
    this._payloadType = this._workflowSchema?.payload 
      ? await getNodeType(this._workflowSchema.payload, this.generics, this.genericParams, undefined, threadId) as unknown as IValueTypeAccess | undefined
      : undefined;

    for (const step of this._workflowSchema?.steps ?? []) {
      if (step.payload)
        step.payloadValueType = await getNodeType(step.payload, this.generics, this.genericParams, undefined, threadId) as ValueType;
    }
  }

  override unload(): void {
    for (const step of this._workflowSchema?.steps ?? [])
      step.payloadValueType = undefined;
  }

  override *getRefTypes(): Generator<INodeType> {
    for (const step of this._workflowSchema?.steps ?? []) {
      if (step.payloadValueType) yield step.payloadValueType;
    }
    yield* super.getRefTypes();
  }
}

/** The runtime type of a workflow step node definition. */
export class WorkflowNodeType extends NodeType implements IValueTypeAccess, IRelationProvider{
  private _workflowNodeSchema?: WorkflowNodeSchema;
  private _relations: IRelation[] | undefined;
  private _args?: FunArgsType;
  private _objectType: IValueTypeAccess | undefined;

  get payload(): ValueType | undefined { return this._payload; }
  private _payload?: ValueType;

  get state(): ValueType | undefined { return this._state; }
  private _state?: ValueType;

  get session(): ValueType | undefined { return this._session; }
  private _session?: ValueType;

  /** Argument definitions. */
  get args(): FunArgsType { return this._args! }  

  get workflowKind(): string { return this._workflowNodeSchema?.kind ?? WORKFLOW_KIND_WORKFLOW; }

  override loadProperties(): IProperty[] {
    this._workflowNodeSchema = getPropertyValue<WorkflowNodeSchema>(this.getNodeSchema(), "workflowNode");
    return this._workflowNodeSchema ? Array.from(getPropertiesBySchemaKind(this._workflowNodeSchema, SCHEMA_KIND_NODE_WORKFLOW_NODE)) : [];
  }

  override async load(threadId?: string) {
    this._args = new FunArgsType(this._workflowNodeSchema?.args ?? []);
    await this._args.load(this.generics, this.genericParams, threadId);
    
    this._objectType = await getNodeType(NS_SYSTEM_OBJECT, undefined, undefined, undefined, threadId) as unknown as IValueTypeAccess;

    if (this._workflowNodeSchema?.payload) {
      this._payload = await getNodeType(this._workflowNodeSchema.payload,  this.generics, this.genericParams, undefined, threadId) as ValueType;
    }

    if (this._workflowNodeSchema?.settings) {
      this._state = await getNodeType(this._workflowNodeSchema.settings,  this.generics, this.genericParams, undefined, threadId) as ValueType;
    }

    if (this._workflowNodeSchema?.session) {
      this._session = await getNodeType(this._workflowNodeSchema.session,  this.generics, this.genericParams, undefined, threadId) as ValueType;
    }
    
    // Load relations from Relations property
    if (!this.isGeneric) {
      const relations = getProperty(this._workflowNodeSchema, Relations)?.getValue<RelationSchema[]>();
      if (relations?.length)
      {
        const rtypes: IRelation[] = [];
        for (const r of relations)
        {
          const rtype = new RelationType(r, this);
          rtypes.push(rtype);
          await rtype.load(threadId, SCHEMA_KIND_NODE_FUNC_ARG);
        }
        this._relations = rtypes;
      }
    }
  }

  unload(): void {
    this._payload = undefined;
    this._state = undefined;
    this._session = undefined;
  }

  *getRefTypes(): Generator<INodeType> {
    if (this._payload) yield this._payload;
    if (this._state) yield this._state;
    if (this._session) yield this._session;
    yield* super.getRefTypes();
  }

  /** Get the value type for the given access path. */
  getAccessValueType(path: string): IValueTypeAccess | undefined {
    const access = splitString(path, ".", 2);
    if (access[0].toLowerCase() === FUNC_RETURN) return this.payload;

    const arg = this._args?.find(arg => arg.name.toLowerCase() === access[0].toLowerCase());
    if (arg) return arg.type;
    return this._objectType; // pass relation check only, may handle it later
  }

  /** Get access entries for this function type. */
  getAccessEntries(): Entry<string>[] {
    const res: Entry<string>[] = [];
    res.push({ value: FUNC_RETURN, hasChildren: this.payload?.hasAccessEntries } as Entry<string>);
    for (const arg of this._args || []) { // no property field
      if (!arg.type) continue;
        const entry = { value: arg.name, hasChildren: false } as Entry<string>;
        res.push(setPropertyValue(entry, Display, arg.getPropertyValue(Display) ?? _LS(arg.name)));
    }
    return res;
  }

  /** Whether this function type has access entries. */
  get hasAccessEntries(): boolean {
    return true;
  }

  /** Get relations defined in this function. */
  *getRelations(): Generator<IRelation> {
    if (this._relations)
      yield* this._relations;
  }
  
  /** Whether this function type is assignable to the given type. */
  isAssignableTo(other: IValueTypeAccess): boolean {
    return false;
  }

  /** Create a new value instance for this type. */
  create(value: unknown, parent?: IValueAccess, propProvider?: IPropertyProvider): IValueAccess {
    throw new Error('Function type cannot be created.');
  }

  addConverter(other: IValueTypeAccess, converter: INodeType): void {}
  getConverter(other: IValueTypeAccess): INodeType | undefined { return undefined; }
  removeConverter(other: IValueTypeAccess, converter: INodeType): void {}
}
