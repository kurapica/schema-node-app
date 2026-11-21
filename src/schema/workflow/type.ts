import type { CallArg, FuncArg, ValueType } from "schema-node-core";

/** The workflow node schema, describes a workflow node type */
export interface WorkflowNodeSchema {
    /** The workflow schema kind */
    kind: string;

    /** The workflow payload schema type */
    payload?: string;

    /** The workflow settings schema type for creation */
    settings?: string;

    /** The workflow session schema type for processing */
    session?: string;

    /** The workflow arguments */
    args?: FuncArg[];
}

/** The workflow schema, the definition stored on a workflow type */
export interface WorkflowSchema {
    /** The workflow payload type if provided */
    payload?: string;

    /** The workflow arguments */
    args?: FuncArg[];

    /** Whether persistence the workflow */
    persistence?: boolean;

    /** Enable full mode in the workflow context */
    fullMode?: boolean;

    /** The workflow steps */
    steps: WorkflowStepSchema[];
}

/** The workflow step schema */
export interface WorkflowStepSchema {
    /** The workflow node name */
    name: string;

    /** The workflow node type */
    type: string;

    /** The workflow node payload */
    payload: string;

    /** The workflow node arguments */
    args?: CallArg[];

    /** The workflow node previous nodes */
    previous?: string[];

    /** The workflow node state */
    state?: unknown;

    /** Fork the workflow node for multiple instances */
    fork?: boolean;

    /** The fork key paths in the payload */
    forkKey?: string[];

    /** Whether the workflow node is un cancelable */
    unCancelable?: boolean;

    /** Whether the previous fork branches should be canceled */
    cancelPre?: boolean;

    /** Whether the payload node data should be saved */
    savePayload?: boolean;

    /** The payload value type */
    payloadValueType?: ValueType;
}
