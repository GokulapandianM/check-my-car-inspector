// Matches check-my-car-api's global response envelope exactly — same
// backend the customer app and admin CRM talk to.
export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string | string[];
  data: T;
  timestamp: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
}
