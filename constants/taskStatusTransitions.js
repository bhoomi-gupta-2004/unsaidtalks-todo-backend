const allowedStatusTransitions = {
  BACKLOG: ["DONE"],
  PENDING: ["DONE"],
  DONE: []
};

module.exports = allowedStatusTransitions;
