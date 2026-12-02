import http from "./http";

export const listStatements = () => http.get("/statements");
export const getStatementDetail = (id) => http.get(`/statements/${id}`);
export const recordPayment = (statementId, payload) =>
  http.post(`/statements/${statementId}/payments`, payload);