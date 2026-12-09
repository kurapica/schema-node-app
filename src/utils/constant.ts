export const APP_PROVIDER = "$app";

export const SCHEMA_KIND_APP = "app";
export const SCHEMA_KIND_APP_FIELD = "app.field";
export const SCHEMA_KIND_APP_WORKFLOW = "app.workflow";

export const SCHEMA_KIND_NODE_EVENT = "node.event";
export const SCHEMA_KIND_NODE_WORKFLOW = "node.workflow";
export const SCHEMA_KIND_NODE_WORKFLOW_NODE = "node.workflow.node";
export const SCHEMA_KIND_NODE_WORKFLOW_STEP = "node.workflow.step";
export const NODE_KIND_EVENT = "event";
export const NODE_KIND_WORKFLOW = "workflow";
export const NODE_KIND_WORKFLOW_NODE = "workflow.node";

export const SCHEMA_KIND_ORDER_EVENT = 20;
export const SCHEMA_KIND_ORDER_WORKFLOW_NODE = 21;
export const SCHEMA_KIND_ORDER_WORKFLOW = 22;
export const SCHEMA_KIND_ORDER_WORKFLOW_STEP = 23;
export const SCHEMA_KIND_ORDER_APP = 30;
export const SCHEMA_KIND_ORDER_APP_FIELD = 31;
export const SCHEMA_KIND_ORDER_APP_WORKFLOW = 32;

export const NS_SYSTEM_EVENT = "system.event";
export const NS_SYSTEM_WORKFLOW = "system.workflow";
export const NS_SYSTEM_WORKFLOW_CRON = `${NS_SYSTEM_WORKFLOW}.cron`;
export const NS_SYSTEM_WORKFLOW_NODE = `${NS_SYSTEM_WORKFLOW}.node`;
export const NS_SYSTEM_WORKFLOW_CONTROL = `${NS_SYSTEM_WORKFLOW}.control`;
export const NS_SYSTEM_WORKFLOW_INTERACTION = `${NS_SYSTEM_WORKFLOW}.interaction`;
export const NS_SYSTEM_WORKFLOW_EVENT = `${NS_SYSTEM_WORKFLOW}.event`;

export const NS_SYSTEM_SCHEMA = "system.schema";
export const NS_SYSTEM_SCHEMA_APP = `${NS_SYSTEM_SCHEMA}.${SCHEMA_KIND_APP}`;
export const NS_SYSTEM_SCHEMA_APP_FIELD = `${NS_SYSTEM_SCHEMA_APP}.field`;
export const NS_SYSTEM_SCHEMA_APP_WORKFLOW = `${NS_SYSTEM_SCHEMA_APP}.workflow`;
export const NS_SYSTEM_SCHEMA_EVENT = `${NS_SYSTEM_SCHEMA}.event`;
export const NS_SYSTEM_SCHEMA_WORKFLOW = `${NS_SYSTEM_SCHEMA}.workflow`;


export const NS_SYSTEM_SCHEMA_REFLECT = `${NS_SYSTEM_SCHEMA}.reflect`;
export const NS_SYSTEM_SCHEMA_REFLECT_APP = `${NS_SYSTEM_SCHEMA_REFLECT}.app`;
export const NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW = `${NS_SYSTEM_SCHEMA_REFLECT}.workflow`;
export const NS_SYSTEM_SCHEMA_REFLECT_WORKFLOW_NODE = `${NS_SYSTEM_SCHEMA_REFLECT}.workflownode`;
export const NS_SYSTEM_SCHEMA_REFLECT_EVENT = `${NS_SYSTEM_SCHEMA_REFLECT}.event`;


export const NS_SYSTEM_SCHEMA_PRO = `${NS_SYSTEM_SCHEMA}.prop`;
export const NS_SYSTEM_SCHEMA_PRO_APP = `${NS_SYSTEM_SCHEMA_PRO}.app`;

// workflow kind
export const WORKFLOW_KIND_WORKFLOW = "workflow";
export const WORKFLOW_KIND_CALL = "call";
export const WORKFLOW_KIND_EVENT = "event";
export const WORKFLOW_KIND_INTERACTION = "interaction";

