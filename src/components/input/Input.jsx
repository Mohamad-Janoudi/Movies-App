import React from "react";

import "./input.scss";

const Input = (props) => {
  return (
    <input
      type={props.type}
      placeholder={props.placeholder}
      value={props.value}
      onChange={props.onChange ? (e) => props.onChange(e) : undefined}
      onKeyUp={props.onKeyUp ? (e) => props.onKeyUp(e) : undefined}
    />
  );
};

export default Input;
