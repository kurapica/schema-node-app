import { Append, Attach, Description, Display, InVisible, Meta, PrimaryIndex, ReadOnly, Require, SchemaKind, SchemaType, UpLimitString } from "schema-node-core";

import type { AppWorkflowSchema } from "./type";

import { ENTITY_PRIMARY_KEY_MAX_LEN, NS_SYSTEM_BOOL, NS_SYSTEM_STRING } from "schema-node-core";
import { NS_SYSTEM_SCHEMA_APP, NS_SYSTEM_SCHEMA_APP_WORKFLOW, NS_SYSTEM_SCHEMA_WORKFLOW, SCHEMA_KIND_APP_WORKFLOW, SCHEMA_KIND_ORDER_APP_WORKFLOW } from "../../utils/constant";
import { AppProvider } from "../../property/common/appProvider";

/** The application workflow reference schema */
@Meta(SchemaKind, [SCHEMA_KIND_APP_WORKFLOW, SCHEMA_KIND_ORDER_APP_WORKFLOW])
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_APP_WORKFLOW}.schema`)
@Meta(Append, [Display, Description])
@Meta(Attach, SCHEMA_KIND_APP_WORKFLOW)
@Meta(AppProvider, "app")
class AppWorkflowSchemaMata implements AppWorkflowSchema {
  /** The application name */
  @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_APP}.type`)
  @Meta(PrimaryIndex, 0)
  @Meta(Require, true)
  @Meta(ReadOnly, true)
  @Meta(InVisible, true)
  app: string;

  /** The name of the workflow reference */
  @Meta(SchemaType, NS_SYSTEM_STRING)
  @Meta(UpLimitString, ENTITY_PRIMARY_KEY_MAX_LEN)
  @Meta(PrimaryIndex, 1)
  @Meta(Require, true)
  name: string;

  /** Whether the workflow is active */
  @Meta(SchemaType, NS_SYSTEM_BOOL)
  active: boolean;

  /** The referenced workflow type */
  @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
  @Meta(Require, true)
  type: string;
}
