import { Meta, SchemaType, OfNodeKind, getNodeType, Require, Return, ArgName, _LS, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE, type IValueTypeAccess } from "schema-node-core";
import { WorkflowNodeType } from "../schema/workflow/runtime";
import { Forkable } from "../schema/workflow/property";

import { NODE_KIND_FUNCTION, NS_SYSTEM_BOOL } from "schema-node-core";
import { NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE, NS_SYSTEM_SCHEMA_WORKFLOW } from "../utils/constant";

@Meta(SchemaType, NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE)
@Meta(OfNodeKind, NODE_KIND_FUNCTION)
export class SystemReflectWorkflowNode
{
  /** Whether the workflow kind is the same */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async iskind(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    workflownode: string | undefined,

    @Meta(ArgName, "kind")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.kind`)
    @Meta(Require, true)
    kind: string
  ): Promise<boolean>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return workflowType?.workflowKind.toLowerCase() === kind.toLowerCase();
  }

  /** Whether the workflow has args */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async hasargs(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string
  ): Promise<boolean>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return !!workflowType?.args?.length;
  }

  /** Whether the workflow has state */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async hasstate(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string
  ): Promise<boolean>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return !!workflowType?.state;
  }

  /** Whether the workflow is forkable */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async isforkable(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string
  ): Promise<boolean>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return workflowType?.getProperty(Forkable)?.getValue<boolean>() ?? false;
  }

  /** Whether the payload of the workflow node is assiable to a specific type */
  @Meta(Return, NS_SYSTEM_BOOL)
  static async ispayloadtype(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string,

    @Meta(ArgName, "type")
    @Meta(SchemaType, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
    @Meta(Require, true)
    payloadtype: string
  ): Promise<boolean>
  {
    const valueType = !payloadtype ? undefined : await getNodeType(payloadtype) as unknown as IValueTypeAccess | undefined;
    if (!valueType) return true;
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return workflowType?.payload && workflowType.payload.isAssignableTo(valueType) || false;
  }

  /** Get the payload type of the workflow */
  @Meta(Return, NS_SYSTEM_SCHEMA_NODE_VALUE_TYPE)
  static async getpayloadtype(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string
  ): Promise<string | undefined>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return workflowType?.payload?.name;
  }

  /** Get the state type of the workflow */
  @Meta(Return, NS_SYSTEM_SCHEMA_WORKFLOW)
  static async getstatetype(
    @Meta(ArgName, "workflownode")
    @Meta(SchemaType, `${NS_SYSTEM_SCHEMA_WORKFLOW}.node.type`)
    @Meta(Require, true)
    workflownode: string
  ): Promise<string | undefined>
  {
    const workflowType = workflownode ? await getNodeType(workflownode) as WorkflowNodeType : undefined;
    return workflowType?.state?.name;
  }
}
