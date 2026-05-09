{
  "name": "Product",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Product name"
    },
    "category": {
      "type": "string",
      "enum": [
        "gents",
        "ladies",
        "girls",
        "boys"
      ],
      "description": "Target category"
    },
    "description": {
      "type": "string",
      "description": "Product description"
    },
    "price": {
      "type": "number",
      "description": "Price of the product"
    },
    "image_url": {
      "type": "string",
      "description": "Product image URL"
    },
    "product_code": {
      "type": "string",
      "description": "Auto-generated unique product code"
    },
    "custom_code": {
      "type": "string",
      "description": "Optional custom code entered by admin"
    },
    "sizes": {
      "type": "array",
      "description": "Available sizes with color options",
      "items": {
        "type": "object",
        "properties": {
          "size": {
            "type": "string"
          },
          "colors": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        }
      }
    },
    "is_active": {
      "type": "boolean",
      "default": true,
      "description": "Whether the product is currently available for pre-order"
    }
  },
  "required": [
    "name",
    "category",
    "price"
  ]
}