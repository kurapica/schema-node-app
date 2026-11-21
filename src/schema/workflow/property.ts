import { Alias, buildFuncCall, Call, ForSchema, Meta, NoInherit, OfNodeKind, Property, PropertyValueType, ReadOnly, Relation, SCHEMA_KIND_NODE, SchemaType, Static, Visible } from "schema-node-core";

import type { WorkflowNodeSchema, WorkflowSchema } from "./type";

import { NS_SYSTEM_BOOL, NS_SYSTEM_LOGIC_EQ, NODE_KIND_PROPERTY } from "schema-node-core";
import { NODE_KIND_WORKFLOW, NODE_KIND_WORKFLOW_NODE, NS_SYSTEM_SCHEMA_WORKFLOW, SCHEMA_KIND_NODE_WORKFLOW_NODE } from "../../utils/constant";

/** The complete workflow definition stored on a workflow type. */
@Meta(Alias, 'workflow')
@Meta(ForSchema, [SCHEMA_KIND_NODE])
@Meta(OfNodeKind, NODE_KIND_PROPERTY)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.workflow`)
@Meta(PropertyValueType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.schema`)
@Meta(NoInherit, true)
@Relation(Visible, Call, buildFuncCall(NS_SYSTEM_LOGIC_EQ, '@kind', NODE_KIND_WORKFLOW))
export class WorkflowProperty extends Property<WorkflowSchema> {}

/** The workflow node definition stored on a workflow node type. */
@Meta(Alias, 'workflowNode')
@Meta(ForSchema, [SCHEMA_KIND_NODE])
@Meta(OfNodeKind, NODE_KIND_PROPERTY)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.workflownode`)
@Meta(PropertyValueType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.schema`)
@Meta(ReadOnly, true)
@Meta(NoInherit, true)
@Relation(Visible, Call, buildFuncCall(NS_SYSTEM_LOGIC_EQ, '@kind', NODE_KIND_WORKFLOW_NODE))
export class WorkflowNodeProperty extends Property<WorkflowNodeSchema> {}

/** Allow the workflow to fork */
@Meta(Alias, 'forkable')
@Meta(ForSchema, SCHEMA_KIND_NODE_WORKFLOW_NODE)
@Meta(OfNodeKind, NODE_KIND_PROPERTY)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.forkable`)
@Meta(PropertyValueType, NS_SYSTEM_BOOL)
@Meta(Static, true)
@Meta(ReadOnly, true)
export class Forkable extends Property<boolean> {};
