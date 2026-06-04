const productModel = require('../models/productModel');

async function getProducts(req, res, next) {
  try {
    const products = await productModel.getAllProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

module.exports = { getProducts };
