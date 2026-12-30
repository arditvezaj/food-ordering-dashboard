import React from "react";
import { Link } from "react-router-dom";

import { Empty } from "../ui";

const NotFound = () => (
  <Empty title="This page doesn't exist">
    <Link to="/" className="font-semibold text-brand hover:underline">
      Back to the start
    </Link>
  </Empty>
);

export default NotFound;
