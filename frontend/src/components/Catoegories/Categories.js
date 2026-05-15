import React from "react";
import { Link } from "react-router-dom";
import "./Categories.css";

function Categories({ onCropClick }) {
  const items = [
    { key: "vegetable", label: "Vegetable", img: "/Categories/veg.png" },
    { key: "fruit", label: "Fruit", img: "/Categories/fruit.png" },
    { key: "grain", label: "Grain", img: "/Categories/grain.png" },
    { key: "spices", label: "Spices", img: "/Categories/spices.png" },
    { key: "other", label: "Other", img: "/Categories/other.png" },
  ];

  return (
    <div>
      <div className="image-row">
        {items.map((item) =>
          onCropClick ? (
            <div
              key={item.key}
              className="image"
              role="button"
              onClick={() => onCropClick(item.label)}
              style={{ cursor: "pointer" }}
            >
              <img
                src={process.env.PUBLIC_URL + item.img}
                alt={item.label}
                className="image"
              />
            </div>
          ) : (
            <Link to={`/${item.key}`} key={item.key}>
              <img
                src={process.env.PUBLIC_URL + item.img}
                alt={item.label}
                className="image"
              />
            </Link>
          )
        )}
      </div>
    </div>
  );
}

export default Categories;
