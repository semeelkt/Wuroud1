{
  "name": "PreOrder",
  "type": "object",
  "properties": {
    "product_id": {
      "type": "string",
      "description": "Reference to the product"
    },
    "product_name": {
      "type": "string",
      "description": "Name of the product ordered"
    },
    "product_code": {
      "type": "string",
      "description": "Auto-generated product code"
    },
    "custom_code": {
      "type": "string",
      "description": "Custom code added by admin"
    },
    "selected_size": {
      "type": "string",
      "description": "Selected size"
    },
    "selected_color": {
      "type": "string",
      "description": "Selected color"
    },
    "customer_name": {
      "type": "string",
      "description": "Customer full name"
    },
    "customer_phone": {
      "type": "string",
      "description": "Customer phone number"
    },
    "customer_email": {
      "type": "string",
      "description": "Customer email"
    },
    "pickup_date": {
      "type": "string",
      "description": "Chosen pickup date"
    },
    "pickup_time": {
      "type": "string",
      "description": "Chosen pickup time"
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "confirmed",
        "cancelled",
        "picked_up"
      ],
      "default": "pending",
      "description": "Order status"
    },
    "notes": {
      "type": "string",
      "description": "Additional notes"
    }
  },
  "required": [
    "product_id",
    "customer_name",
    "customer_phone"
  ]
}