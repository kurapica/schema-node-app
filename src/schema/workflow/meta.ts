import { AccessEntryConsumer, AccessValueTypeProvider, Append, ARRAY_ELEMENT, ARRAY_PREVIOUS, Assign, Attach, Base, BlackList, buildFuncCall, Call, CascadeDepth, DataNodeType, Default, Description, Display, DisplayOnly, EntrySource, EntrySourceProvider, Generics, InVisible, KindProvider, Meta, NODE_KIND_ARRAY, NODE_KIND_BOOL, NODE_KIND_DATE, NODE_KIND_DECIMAL, NODE_KIND_ENUM, NODE_KIND_INT, NODE_KIND_STRING, NODE_SELF, NodeKind, NS_SYSTEM_BOOL, NS_SYSTEM_INTRINSIC, NS_SYSTEM_LIST, NS_SYSTEM_LOGIC, NS_SYSTEM_OBJECT, NS_SYSTEM_SCHEMA_FUNC, NS_SYSTEM_SCHEMA_FUNC_CALL_ARG, NS_SYSTEM_SCHEMA_NODE_TYPE, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE, NS_SYSTEM_SCHEMA_REFLECT_IS_NODE_KIND, NS_SYSTEM_SCHEMA_REFLECT_TYPE, NS_SYSTEM_STRING, OfNodeKind, OverrideType, PrimaryIndex, Relation, Relations, Require, RuntimeNodeType, SCHEMA_KIND_NODE_FUNC_ARG, SCHEMA_KIND_ORDER_FUNC, SchemaKind, SchemaType, UpLimitString, Valid, Visible, ENTITY_PRIMARY_KEY_MAX_LEN, VariadicEnable } from "schema-node-core";

import type { CallArg, FuncArg, ValueType } from "schema-node-core";
import type { WorkflowNodeSchema, WorkflowSchema, WorkflowStepSchema } from "./type";

import { SCHEMA_KIND_NODE_WORKFLOW, SCHEMA_KIND_NODE_WORKFLOW_NODE, SCHEMA_KIND_NODE_WORKFLOW_STEP, SCHEMA_KIND_ORDER_WORKFLOW, SCHEMA_KIND_ORDER_WORKFLOW_NODE, SCHEMA_KIND_ORDER_WORKFLOW_STEP, NS_SYSTEM_SCHEMA_WORKFLOW, NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW, NODE_KIND_WORKFLOW, NODE_KIND_WORKFLOW_NODE, NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE } from "../../utils/constant";
import { WorkflowNodeType, WorkflowType } from "./runtime";
import { WorkflowNode } from "./node/workflowNode";
import { WorkflowArgsNode } from "./node/workflowArgsNode";
import { WorkflowCallNode } from "./node/workflowCallNode";
import { WorkflowCallArgsNode } from "./node/workflowCallArgsNode";

/** The workflow node schema meta */
@Meta(SchemaKind, [SCHEMA_KIND_NODE_WORKFLOW_NODE, SCHEMA_KIND_ORDER_WORKFLOW_NODE])
@Meta(NodeKind, [NODE_KIND_WORKFLOW_NODE, SCHEMA_KIND_ORDER_WORKFLOW_NODE])
@Meta(RuntimeNodeType, WorkflowNodeType)
@Meta(Append, [Generics, Relations])
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.schema`)
@Meta(Attach, SCHEMA_KIND_NODE_WORKFLOW_NODE)
class WorkflowNodeSchemaMeta implements WorkflowNodeSchema {
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.kind`)
    @Meta(Require, true)
    kind: string = 'workflow';

    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    payload?: string;

    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    settings?: string;

    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    session?: string;

    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_FUNC}.args`)
    @Meta(VariadicEnable, true)
    args?: FuncArg[];
}

/** The workflow schema meta, the workflow definition stored on a workflow type */
@Meta(SchemaKind, [SCHEMA_KIND_NODE_WORKFLOW, SCHEMA_KIND_ORDER_WORKFLOW])
@Meta(NodeKind, [NODE_KIND_WORKFLOW, SCHEMA_KIND_ORDER_FUNC])
@Meta(RuntimeNodeType, WorkflowType)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.schema`)
@Meta(Attach, SCHEMA_KIND_NODE_WORKFLOW)
@Meta(EntrySourceProvider, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.getaccessentries`, '@args', `@steps.${ARRAY_PREVIOUS}`, `@steps.${ARRAY_ELEMENT}.previous`, false, NODE_SELF))
@Meta(AccessValueTypeProvider, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.getaccessvaluetype`, '@args', `@steps.${ARRAY_PREVIOUS}`, NODE_SELF))
@Meta(KindProvider, SCHEMA_KIND_NODE_FUNC_ARG)
@Relation(EntrySource, Assign, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.getaccessentries`, `@steps.${ARRAY_PREVIOUS}`), `steps.${ARRAY_ELEMENT}.previous.${ARRAY_ELEMENT}`)
class WorkflowSchemaMeta implements WorkflowSchema {
    /** The workflow payload type */
    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    payload?: string;

    /** The workflow arguments */
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_FUNC}.args`)
    @Meta(VariadicEnable, true)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_LOGIC}.notempty`, '@payload'))
    args?: FuncArg[];

    /** Whether persistence the workflow */
    persistence?: boolean;

    /** Enable full mode */
    fullMode?: boolean;

    /** The workflow steps */
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.steps`)
    steps: WorkflowStepSchema[] = [];
}

/** The workflow step schema meta */
@Meta(SchemaKind, [SCHEMA_KIND_NODE_WORKFLOW_STEP, SCHEMA_KIND_ORDER_WORKFLOW_STEP])
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.step`)
@Meta(Append, [Display, Description])
@Meta(Attach, SCHEMA_KIND_NODE_WORKFLOW_STEP)
@Meta(DataNodeType, WorkflowNode)
class WorkflowStepSchemaMeta implements WorkflowStepSchema {
    /** The workflow node name */
    @Meta(SchemaType, NS_SYSTEM_STRING)
    @Meta(UpLimitString, ENTITY_PRIMARY_KEY_MAX_LEN)
    @Meta(PrimaryIndex, 0)
    @Meta(Require, true)
    name: string = '';

    /** The workflow node type */
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    type: string = '';

    /** The workflow node payload */
    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    @Meta(DisplayOnly, true)
    @Relation(Default, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.getpayloadtype`, '@type'))
    payload: string = '';

    /** The workflow node arguments */
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_SCHEMA_FUNC_CALL_ARG}>`)
    @Meta(DataNodeType, WorkflowArgsNode)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.hasargs`, '@type'))
    args?: CallArg[];

    /** The workflow node previous nodes */
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_STRING}>`)
    @Relation(CascadeDepth, Assign, 1, `previous.${ARRAY_ELEMENT}`)
    @Relation(BlackList, Call, buildFuncCall(`${NS_SYSTEM_INTRINSIC}.assign`, `@previous.${ARRAY_PREVIOUS}`), `previous.${ARRAY_ELEMENT}`)
    previous?: string[];

    /** The workflow node state */
    @Meta(SchemaType, NS_SYSTEM_OBJECT)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.hasstate`, '@type'))
    @Relation(OverrideType, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.getstatetype`, '@type'))
    state?: unknown;

    /** Fork the workflow node for multiple instances */
    @Meta(SchemaType, NS_SYSTEM_BOOL)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.isforkable`, '@type'))
    fork?: boolean;

    /** The fork key paths in the payload */
    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_STRING}>`)
    @Relation(AccessEntryConsumer, Assign, buildFuncCall(NS_SYSTEM_SCHEMA_REFLECT_IS_NODE_KIND, NODE_SELF, false, NODE_KIND_ENUM, NODE_KIND_STRING, NODE_KIND_INT, NODE_KIND_DECIMAL, NODE_KIND_DATE, NODE_KIND_BOOL), `forkKey.${ARRAY_ELEMENT}`)
    @Relation(AccessValueTypeProvider, Assign, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_TYPE}.getaccessvaluetype`, '@payload', NODE_SELF), `forkKey.${ARRAY_ELEMENT}`)
    @Relation(EntrySource, Assign, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_TYPE}.getaccessentries`, '@payload', NODE_SELF), `forkKey.${ARRAY_ELEMENT}`)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE}.isforkable`, '@type'))
    @Relation(InVisible, Call, buildFuncCall(NS_SYSTEM_SCHEMA_REFLECT_IS_NODE_KIND, '@payload', false, NODE_KIND_ARRAY))
    forkKey?: string[];

    /** Whether the workflow node is un cancelable */
    @Meta(SchemaType, NS_SYSTEM_BOOL)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_LOGIC}.not`, '@fork'))
    unCancelable?: boolean;

    /** Whether the previous fork branches should be canceled */
    @Meta(SchemaType, NS_SYSTEM_BOOL)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_LOGIC}.notempty`, '@forkKey'))
    cancelPre?: boolean;

    /** Whether the payload node data should be saved */
    @Meta(SchemaType, NS_SYSTEM_BOOL)
    @Relation(Visible, Call, buildFuncCall(`${NS_SYSTEM_LOGIC}.notempty`, '@payload'))
    savePayload?: boolean;

    /** The payload value type (runtime only) */
    payloadValueType?: ValueType;
}

@Meta(OfNodeKind, NODE_KIND_STRING)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
@Meta(Base, NS_SYSTEM_SCHEMA_NODE_TYPE)
@Meta(Valid, buildFuncCall(NS_SYSTEM_SCHEMA_REFLECT_IS_NODE_KIND, NODE_SELF, false, NODE_KIND_WORKFLOW_NODE))
class WorkflowNodeTypeMeta {}

@Meta(OfNodeKind, NODE_KIND_STRING)
@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
@Meta(Base, NS_SYSTEM_SCHEMA_NODE_TYPE)
@Meta(Valid, buildFuncCall(NS_SYSTEM_SCHEMA_REFLECT_IS_NODE_KIND, NODE_SELF, false, NODE_KIND_WORKFLOW))
class WorkflowTypeMeta {}

@Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.call`)
@Meta(DataNodeType, WorkflowCallNode)
class WorkflowCall {

    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    @Meta(DisplayOnly, true)
    @Meta(InVisible, true)
    payload?: string;

    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.type`)
    @Meta(Valid, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.notforkable`, NODE_SELF))
    @Relation(Valid, Assign, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.withpayload`, NODE_SELF, '@payload'))
    workflow?: string;

    @Meta(SchemaType, `${NS_SYSTEM_LIST}<${NS_SYSTEM_SCHEMA_FUNC_CALL_ARG}>`)
    @Meta(DataNodeType, WorkflowCallArgsNode)
    @Meta(Valid, buildFuncCall(`${NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW}.hasargs`, '@workflow'))
    args?: CallArg[];
}