import { Meta, SchemaType, OfNodeKind, getNodeType, Require, Return, ArgName, _LS, combinePaths, Display, EntryRoot, getPropertyValue, NODE_KIND_ARRAY, NS_SYSTEM_ENTRY_ACCESS, NS_SYSTEM_LIST, NS_SYSTEM_STRING, setPropertyValue, ValueType, type Entry, type EntryAccess, NS_SYSTEM_SCHEMA_FUNC, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE, CollectionAccess, ArrayType, Variadic } from "schema-node-core";
import { WorkflowType, WorkflowNodeType } from "../schema/workflow/runtime";

import { NODE_KIND_FUNCTION, NS_SYSTEM_BOOL } from "schema-node-core";
import { NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW, NS_SYSTEM_SCHEMA_WORKFLOW } from "../utils/constant";
import type { FuncArg } from "schema-node-core";
import type { WorkflowStepSchema } from "../schema/workflow/type";

@Meta(SchemaType, NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW)
@Meta(OfNodeKind, NODE_KIND_FUNCTION)
export class SystemReflectWorkflow
{
  /** Checks if the workflow type's payload type match the given type */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async withpayload(
    @Meta(ArgName, 'workflow')
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
    @Meta(Require, true)
    workflow: string,

    @Meta(ArgName, 'type')
    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    type: string
  ): Promise<boolean> {
    if (!type?.length) return true;
    const nodeType = !workflow ? undefined : await getNodeType(workflow) as WorkflowType | undefined;
    if (!nodeType?.payloadType) return false;
    const returnType = !type ? undefined : await getNodeType(type) as ValueType | undefined;
    if (!returnType) return true;
    return nodeType.payloadType.isAssignableTo(returnType) || false;
  }

  /** Whether the workflow has args */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async hasargs(
    @Meta(ArgName, "workflow")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
    @Meta(Require, true)
    workflow: string
  ): Promise<boolean>
  {
    const workflowType = workflow ? await getNodeType(workflow) as WorkflowType : undefined;
    return !!workflowType?.args?.length;
  }

  /** Get the payload type of the workflow */
  @Meta(Return, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
  static async getpayloadtype(
    @Meta(ArgName, "workflow")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
    @Meta(Require, true)
    workflow: string
  ): Promise<string | undefined>
  {
    const workflowType = workflow ? await getNodeType(workflow) as WorkflowType : undefined;
    return workflowType?.payloadType?.name;
  }

  /** Get the payload type of the workflow */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async notforkable(
    @Meta(ArgName, "workflow")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
    @Meta(Require, true)
    workflow: string
  ): Promise<boolean>
  {
    const workflowType = workflow ? await getNodeType(workflow) as WorkflowType : undefined;
    return workflowType?.isForkable === false;
  }

  /** Gets the sub entries of the workflow args and step payloads */
  @Meta(Return, `${NS_SYSTEM_LIST}<${NS_SYSTEM_ENTRY_ACCESS}<${NS_SYSTEM_STRING}>>`)
  static async getaccessentries(
    @Meta(ArgName, 'args')
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_FUNC}.args`)
    args?: FuncArg[],

    @Meta(ArgName, 'steps')
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_SCHEMA_WORKFLOW}.step>`)
    steps?: WorkflowStepSchema[],

    @Meta(ArgName, 'previous')
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_STRING}`)
    previous?: string[],

    @Meta(ArgName, 'isCollection')
    @Meta(SchemaType, NS_SYSTEM_BOOL)
    @Meta(CollectionAccess, true)
    isCollection?: boolean,
    
    @Meta(ArgName, 'path')
    @Meta(SchemaType, NS_SYSTEM_STRING)
    path?: string,

    @Meta(ArgName, 'root')
    @Meta(SchemaType, NS_SYSTEM_STRING)
    @Meta(EntryRoot, true)
    root?: string
  ): Promise<EntryAccess<string>[]> {
    path = path?.toLowerCase() ?? '';
    root = root?.toLowerCase() ?? '';
    if (path && root && path !== root && !path.startsWith(`${root}.`)) return [];

    // first
    const first: Entry<string>[] = [];
    let curr: Entry<string> | undefined;
    let valueType: ValueType | undefined;

    // arguments from workflow args
    if (args?.length) {
      for (const arg of args) {
        if (!arg.name || !arg.type) continue;
        let argType = await getNodeType(arg.type) as ValueType;
        if (!argType) continue;
        
        /** If the argument is variadic, then the type is the array type */
        if (getPropertyValue(arg, Variadic) && !(argType instanceof ArrayType)){
          argType = argType.arrayType ?? await getNodeType(`${NS_SYSTEM_LIST}<${arg.type}>`) as ValueType;
          if (!argType) continue;
        }
        
        const entry: Entry<string> = { value: arg.name, hasChildren:  (isCollection || argType.kind !== NODE_KIND_ARRAY) && argType.hasAccessEntries };
        setPropertyValue(entry, Display, getPropertyValue(arg, Display) ?? _LS(arg.name));
        first.push(entry);
        if (!curr && path && (path === arg.name.toLowerCase() || path.startsWith(`${arg.name.toLowerCase()}.`))) {
          curr = entry;
          valueType = argType;
        if (isCollection && argType instanceof ArrayType) valueType = argType.element;
        }
      }
    }

    // filter steps by previous
    if (steps?.length && previous?.length){
      const set = new Set(previous);
      const addSet = (prev: string[] | undefined) => {
        if (!prev?.length) return;
        for (const s of steps!) {
          if (set.has(s.name)) continue;
          set.add(s.name);
          addSet(s.previous);
        }
      }
      addSet(previous);
      steps = steps.filter(s => set.has(s.name));
    }

    // step nodes
    for (const step of steps ?? [])
    {
      if (!step.name || !step.type) continue;
      const ftype = await getNodeType(step.type) as WorkflowNodeType;
      if (!ftype?.payload) continue;
      const entry: Entry<string> = { value: step.name, hasChildren: (isCollection || ftype.payload.kind !== NODE_KIND_ARRAY) && ftype.payload.hasAccessEntries };
      setPropertyValue(entry, Display, getPropertyValue(step, Display) ?? _LS(step.name));
      first.push(entry);
      if (!curr && path && (path === step.name.toLowerCase() || path.startsWith(`${step.name.toLowerCase()}.`))) {
        curr = entry;
        valueType = ftype.payload;
        if (isCollection && ftype.payload instanceof ArrayType) valueType = ftype.payload.element;
      }
    }

    const result: EntryAccess<string>[] = [ { children: first } ];
    while (valueType)
    {
      const accessEntry: EntryAccess<string> = {};
      const accesses = valueType.kind !== NODE_KIND_ARRAY ? valueType.getAccessEntries() : [];
      if (curr)
      {
        accessEntry.entry = setPropertyValue(
          { value: curr.value, hasChildren: accesses.length > 0 },
          Display,
          getPropertyValue(curr, Display)
        );
      }
      accessEntry.children = accesses;

      // check next part
      let next: ValueType | undefined;
      let nextcurr = curr;
      for (const a of accesses)
      {
        const n = a.value;
        const nvtype = valueType.getAccessValueType(n);
        if (curr) a.value = combinePaths(curr.value, n);
        if (nvtype?.kind === NODE_KIND_ARRAY) a.hasChildren = false;
        if (path && (path === a.value || path.startsWith(a.value + '.')))
        {
          next = nvtype;
          nextcurr = a;
        }
      }
      result.push(accessEntry);
      valueType = next;
      curr = nextcurr;
    }

    // cut
    return root ? result.filter(e => (e.entry?.value?.length ?? 0) >= root.length) : result;
  }

  /** Gets the value type of the access path (args or step payloads) */
  @Meta(Return, NS_SYSTEM_STRING)
  static async getaccessvaluetype(
    @Meta(ArgName, 'args')
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_FUNC}.args`)
    args?: FuncArg[],

    @Meta(ArgName, 'steps')
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_SCHEMA_WORKFLOW}.step>`)
    steps?: WorkflowStepSchema[],

    @Meta(ArgName, 'path')
    @Meta(SchemaType, NS_SYSTEM_STRING)
    path?: string
  ): Promise<string | undefined> {
    path = path?.toLowerCase();
    if (!path) return undefined;
    const paths = path.split('.');
    const fieldName = paths[0].toLowerCase();
    let valueType: ValueType | undefined;

    // check workflow args first
    const argType = args?.find(a => a.name?.toLowerCase() === fieldName)?.type;
    if (argType) {
      valueType = await getNodeType(argType) as ValueType;
    }
    else {
      const stepType = steps?.find(s => s.name?.toLowerCase() === fieldName)?.type;
      valueType = stepType ? (await getNodeType(stepType) as WorkflowNodeType)?.payload : undefined;
    }
    for (let i = 1; i < paths.length; i++)
    {
      if (!valueType) return undefined;
      if (valueType instanceof ArrayType) valueType = valueType.element;
      valueType = valueType?.getAccessValueType(paths[i]) as ValueType;
    }
    return valueType?.name;
  }
}
