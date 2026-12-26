type Option = { value: string; label: string };

export type OrgData = {
  business_units: Option[];
  order_business_units: Option[];
  legal_entities: Option[];
  branches_by_legal_entity: Record<string, string[]>;
  currencies: Option[];
  procurement_currencies: Option[];
};

export const orgData: OrgData = {
  business_units: [
    { value: "pen_promo", label: "Pen Promo" },
    { value: "pen_print", label: "Pen Print" },
    { value: "pen_pack", label: "Pen Pack" },
    { value: "pen_techno", label: "Pen Techno" },
    { value: "concept", label: "Concept" },
  ],
  order_business_units: [
    { value: "all", label: "All" },
    { value: "pen_promo", label: "Pen Promo" },
    { value: "pen_print", label: "Pen Print" },
    { value: "pen_pack", label: "Pen Pack" },
    { value: "pen_techno", label: "Pen Techno" },
    { value: "concept", label: "Concept" },
  ],
  legal_entities: [
    { value: "pen_iraq", label: "PEN Advertising — Iraq" },
    {
      value: "pen_mumayyaz_iraq",
      label: "PEN Advertising Mumayyaz — Iraq",
    },
    { value: "pen_intl", label: "PEN Advertising — International" },
    { value: "concept_turkiye", label: "Concept Advertising — Türkiye" },
  ],
  branches_by_legal_entity: {
    pen_iraq: ["Baghdad", "Erbil", "Karbala"],
    pen_mumayyaz_iraq: ["Baghdad", "Erbil", "Karbala"],
    pen_intl: ["International"],
    concept_turkiye: ["Istanbul"],
  },
  currencies: [
    { value: "USD", label: "USD" },
    { value: "IQD", label: "IQD" },
    { value: "EUR", label: "EUR" },
    { value: "TRY", label: "TRY" },
  ],
  procurement_currencies: [
    { value: "USD", label: "USD" },
    { value: "IQD", label: "IQD" },
    { value: "EUR", label: "EUR" },
    { value: "TRY", label: "TRY" },
    { value: "CNY", label: "CNY" },
  ],
};
