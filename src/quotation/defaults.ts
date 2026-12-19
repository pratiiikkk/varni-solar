export const originalPlans = [
  {
    name: "Premium",
    price: "14511.64",
    service: "0",
    description: "VARNI · Copper · High flow",
  },
  {
    name: "Eco",
    price: "12116.24",
    service: "1 year",
    description: "VARNI · Copper · Less flow",
  },
  {
    name: "Medium",
    price: "10499.64",
    service: "3 months",
    description: "VARNI · Aluminum · Mini",
  },
];
export const originalRows = [
  ["360° sprinkler guarantee", "20 years", "1 year", "3 months"],
  ["uPVC pipe", "Sumolex", "Sumolex", "Local"],
  ["uPVC pipe fitting", "Supream", "Supream", "Local"],
  ["Pump brand", "VARNI", "VARNI", "VARNI"],
  ["Pump material", "Copper", "Copper", "Aluminum"],
  ["Pump flow", "High flow", "Less flow", "Mini"],
  [
    "Pump coverage",
    "2-year replacement",
    "1-year replacement",
    "3-month warranty",
  ],
  ["Timer", "Prime - Heavy Quality", "Prime", "Local"],
  ["Filter", "Screen Filter", "Normal Filter", "Not included"],
  ["Drain clip", "ABS-UV protected", "Normal clip", "Not included"],
  ["Wiper cleaning", "Included", "Not included", "Not included"],
  [
    "Timer coverage",
    "2-year replacement",
    "1-year replacement",
    "3-month warranty",
  ],
];
export const originalTerms = [
  "વધારાના ફુવારા અથવા અન્ય કામનો ખર્ચ અલગ રહેશે. કામ શરૂ કરતાં પહેલાં દર અને ખર્ચ નક્કી કરવા.",
  "ઊંચાઈ પર પેનલ સુધી પહોંચવાની વ્યવસ્થા ગ્રાહકે કરવાની રહેશે. વાયરિંગ PVC ક્લેમ્પથી થશે.",
  "વાયરિંગમાં ફેરફાર માટે ગ્રાહકે પોતાના ઇલેક્ટ્રિશિયનની મદદ લેવી.",
  "કામ પૂરું થયા પછી એ જ દિવસે સ્થળ પર તરત ચુકવણી કરવાની રહેશે.",
];
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
