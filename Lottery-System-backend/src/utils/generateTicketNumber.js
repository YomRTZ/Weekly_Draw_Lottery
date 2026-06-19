import crypto from "crypto";

export const generateTicketNumber = () => {
  return crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase();
};