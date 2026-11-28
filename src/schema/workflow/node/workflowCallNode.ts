import { StructNode, EnumNode, StringNode, FuncCallArgsNode, StructType, type FuncExp, type IValueAccess, type IPropertyProvider, getNodeType, FunctionType, ApplyMode } from "schema-node-core";
import type { WorkflowCallArgsNode } from "./workflowCallArgsNode";
import type { WorkflowType } from "../runtime";

/** The expression node contains the expression definition, used to apply the relations from the function argument */
export class WorkflowCallNode extends StructNode
{
  // #region ── ctor & dtor ───────────────────────────────────────────────────

  /** The function */
  readonly workflow: StringNode;

  /** The arguments */
  readonly args: WorkflowCallArgsNode;

  constructor(type: StructType, value: FuncExp | undefined, parent?: IValueAccess, ...propProviders: IPropertyProvider[]) {
    super(type, value, parent, ...propProviders);
    this.workflow = this.getAccessValue("workflow") as StringNode;
    this.args = this.getAccessValue("args") as WorkflowCallArgsNode;

    this.recordSubscription(this.workflow.subscribe(this.refreshExpArgs, true));
  }

  // #endregion

  // #endregion

  // #region ── Utility ─────────────────────────────────────────────────────────

  private refreshExpArgs = async () => {
    const func = this.workflow.value as string;
    const workflowType = func ? await getNodeType(func) as WorkflowType : undefined;
    this.args.refreshFuncCall(workflowType);
  }

  //#endregion
}