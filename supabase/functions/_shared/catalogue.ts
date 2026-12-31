// Copied from the app by `npm run payments:sync`. Do not edit here.
interface Option { id: string; name: string; price: number }
interface Catalogue {
  deliveryFee: number
  vehicles: Record<string, number>
  sellers: Record<string, string[]>
  items: Record<string, { price: number; sizes: Option[]; extras: Option[] }>
}

export const CATALOGUE: Catalogue = {
  "deliveryFee": 700,
  "vehicles": {
    "bike": 0,
    "keke": 300,
    "car": 800
  },
  "sellers": {
    "jollof-house": [
      "jollof",
      "fried-rice",
      "spicy-chicken",
      "fries",
      "iced-cola"
    ],
    "bun-street": [
      "double-burger",
      "flame-burger",
      "garden-burger",
      "fries",
      "iced-cola"
    ],
    "home-pot": [
      "soup-swallow",
      "fries",
      "iced-cola"
    ],
    "ember-grill": [
      "beef-ribs",
      "chicken-strips",
      "fries",
      "iced-cola"
    ],
    "clay-oven": [
      "margherita",
      "chicken-pizza",
      "fries",
      "iced-cola"
    ],
    "wrap-corner": [
      "chicken-shawarma",
      "fries",
      "iced-cola"
    ],
    "green-table": [
      "protein-bowl",
      "garden-bowl",
      "fries",
      "iced-cola"
    ],
    "fresh-basket": [
      "apple",
      "banana",
      "tomato",
      "onion",
      "potato"
    ],
    "corner-mart": [
      "rice-bag",
      "pasta",
      "oil",
      "bread",
      "eggs"
    ],
    "quick-shop": [
      "juice",
      "water",
      "cookies",
      "choc",
      "soap"
    ]
  },
  "items": {
    "jollof": {
      "price": 3500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "plantain",
          "name": "Fried plantain",
          "price": 600
        },
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "double-burger": {
      "price": 4200,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "patty",
          "name": "Extra patty",
          "price": 1200
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "spicy-chicken": {
      "price": 3800,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "flame-burger": {
      "price": 3900,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "patty",
          "name": "Extra patty",
          "price": 1200
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "soup-swallow": {
      "price": 3000,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "fried-rice": {
      "price": 2800,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "plantain",
          "name": "Fried plantain",
          "price": 600
        },
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "garden-burger": {
      "price": 3600,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "patty",
          "name": "Extra patty",
          "price": 1200
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "chicken-strips": {
      "price": 3200,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "margherita": {
      "price": 5800,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "chicken-pizza": {
      "price": 6500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "chicken-shawarma": {
      "price": 2500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "beef-ribs": {
      "price": 7500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "protein-bowl": {
      "price": 3200,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "garden-bowl": {
      "price": 2600,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "chicken",
          "name": "Extra chicken",
          "price": 1500
        },
        {
          "id": "egg",
          "name": "Fried egg",
          "price": 400
        }
      ]
    },
    "fries": {
      "price": 1500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 800
        },
        {
          "id": "xl",
          "name": "X Large",
          "price": 1500
        }
      ],
      "extras": [
        {
          "id": "cheese",
          "name": "Extra cheese",
          "price": 500
        },
        {
          "id": "pepper",
          "name": "Extra pepper sauce",
          "price": 200
        }
      ]
    },
    "iced-cola": {
      "price": 900,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        },
        {
          "id": "large",
          "name": "Large",
          "price": 300
        }
      ],
      "extras": [
        {
          "id": "ice",
          "name": "Extra ice",
          "price": 0
        }
      ]
    },
    "apple": {
      "price": 2500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "banana": {
      "price": 1200,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "tomato": {
      "price": 1800,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "onion": {
      "price": 1500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "potato": {
      "price": 2200,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "rice-bag": {
      "price": 9500,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "pasta": {
      "price": 1100,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "oil": {
      "price": 4800,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "bread": {
      "price": 1600,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "eggs": {
      "price": 3000,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "juice": {
      "price": 1700,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "water": {
      "price": 1400,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "cookies": {
      "price": 1300,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "choc": {
      "price": 1900,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    },
    "soap": {
      "price": 900,
      "sizes": [
        {
          "id": "regular",
          "name": "Regular",
          "price": 0
        }
      ],
      "extras": []
    }
  }
}
