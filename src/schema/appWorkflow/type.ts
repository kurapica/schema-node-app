/** The application workflow reference */
export interface AppWorkflowSchema {
  /** The application name */
  app: string;

  /** The name of the workflow reference */
  name: string;

  /** Whether the workflow is active */
  active: boolean;

  /** The referenced workflow type */
  type: string;

  /** The error message */
  error?: string;
}
