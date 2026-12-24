const productInclude = (models) => [
  {
    model: models.OutdoorActivity,
    as: "activityModels",
    attributes: ["slug"],
    through: { attributes: ["position"] },
    required: false,
  },
  {
    model: models.OutdoorFeature,
    as: "featureModels",
    attributes: ["slug"],
    through: { attributes: ["position"] },
    required: false,
  },
];

module.exports = { productInclude };
