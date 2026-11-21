import { getPropertiesBySchemaKind, deepClone } from "schema-node-core";

import type { NodeType, IProperty } from "schema-node-core";
import type { AppWorkflowSchema } from "./type";
import type { IAppType, IAppWorkflowType } from "../app/type";

import { SCHEMA_KIND_APP_WORKFLOW } from "../../utils/constant";

/** The type of the application workflow reference. */
export class AppWorkflowType implements IAppWorkflowType {
  private readonly _appWorkflowSchema: AppWorkflowSchema;
  private _props?: IProperty[];

  constructor(app: IAppType, schema: AppWorkflowSchema) {
    this.application = app;
    this._appWorkflowSchema = schema;
  }

  /** The application of the workflow. */
  readonly application: IAppType;

  /** The name of the application. */
  get app(): string { return this.application.name; }

  /** The name of the workflow reference. */
  get name(): string { return this._appWorkflowSchema.name; }

  /** The referenced workflow type. */
  get type(): string { return this._appWorkflowSchema.type; }

  /** Whether the workflow is active. */
  get active(): boolean { return this._appWorkflowSchema.active; }

  /** The error message of the workflow reference. */
  get error(): string | undefined { return this._appWorkflowSchema.error; }

  /** The schema of the workflow reference. */
  getWorkflowSchema(): AppWorkflowSchema { return deepClone(this._appWorkflowSchema); }

  /** Load the workflow reference. */
  async load(threadId?: string) {
    this._props = Array.from(getPropertiesBySchemaKind(this._appWorkflowSchema, SCHEMA_KIND_APP_WORKFLOW));
  }

  /** The reference types of the workflow reference. */
  *getRefTypes(): Generator<NodeType> {
  }

  /** The property of the workflow reference. */
  getProperty<T extends IProperty>(propCtor: new () => T): T | undefined {
    return this._props?.find(p => p instanceof propCtor) as T;
  }

  /** The properties of the workflow reference. */
  *getProperties<T extends IProperty>(propCtor: new () => T): Generator<T> {
    if (this._props) {
      for (const prop of this._props) {
        if (prop instanceof propCtor) {
          yield prop;
          if (!prop.stackable) return;
        }
      }
    }
  }
}
