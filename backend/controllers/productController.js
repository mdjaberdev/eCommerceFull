const Product = require("../models/productSchema");
const schema = require("../utils/schemaForExcle");
const { readSheet } = require("read-excel-file/node");

// CREATE PRODUCT
const createProductController = async (req, res) => {
  try {
    const {
      title,
      description,
      shortDescription,
      price,
      discountType,
      discountPrice,
      discountDate,
      stock,
      category,
      subCategory,
      owner,
      isMain,
    } = req.body;

    // if (
    //   !title ||
    //   !description ||
    //   !shortDescription ||
    //   !price ||
    //   !discountPrice ||
    //   !category ||
    //   !subCategory ||
    //   !owner ||
    //   !isMain
    // ) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Please fill the all fields",
    //   });
    // }

    if (discountType && discountPrice) {
      if (discountType == "percent") {
        let afterDiscount = (price * discountPrice) / 100;
        if (afterDiscount >= price) {
          return res.status(400).json({
            success: false,
            message: "Invalid discount",
          });
        }
      } else {
        if (discountPrice >= price) {
          return res.status(400).json({
            success: false,
            message: "Invalid discount",
          });
        }
      }
    }

    if (discountDate) {
      const inputDate = new Date(discountDate);
      const today = new Date();
      inputDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      if (inputDate < today) {
        return res.status(400).json({
          success: false,
          message: "Discount date cannot be in the past",
        });
      }
    }

    //   IMAGES
    const images = [];
    req.files?.map((item, index) => {
      images.push({
        url: item.path,
        isMain: index == isMain ? true : false,
      });
    });

    const slug = title.toLowerCase().split(" ").join("-");
    const existingSlug = await Product.findOne({ slug: slug });
    if (existingSlug) {
      return res.status(400).json({
        success: false,
        message: "Slug already exists",
      });
    }
    const sku = `eco-${Date.now()}`;
    // const existingSku = await Product.findOne({ sku: sku });
    // if (existingSku) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Sku already exists",
    //   });
    // }

    const product = new Product({
      title: title,
      description: description,
      shortDescription: shortDescription,
      price: price,
      discountType: discountType,
      discountPrice: discountPrice,
      discountDate: discountDate,
      stock: stock,
      category: category,
      subCategory: subCategory,
      owner: owner,
      slug: slug,
      sku: sku,
      images: images,
    });

    await product.save();

    return res.status(201).json({
      success: true,
      message: "Product created",
      product: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// ALL PRODUCT

const getAllProductController = async (req, res) => {
  try {
    const allProduct = await Product.find({}).populate([
      "category",
      "subCategory",
      "owner",
    ]);
    return res.status(200).json({
      success: true,
      message: "All product",
      count: allProduct.length,
      allProduct: allProduct,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// Single Product

const singleProductController = async (req, res) => {
  const { slug } = req.params;
  if (!slug) {
    return res.status(400).json({
      success: false,
      message: "Invalid Data",
    });
  }
  const existingSlug = await Product.findOne({ slug });
  if (!existingSlug) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Single Product",
    data: existingSlug,
  });
};

// CATEGORY WISE PRODUCT
const categoryWiseProductController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid Data",
      });
    }
    const categoryWisePro = await Product.find({ category: id }).populate([
      "category",
      "subCategory",
      "owner",
    ]);

    if (!categoryWisePro || categoryWisePro.length == 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Category wise Product`,
      count: categoryWisePro.length,
      categoryWisePro: categoryWisePro,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// SUBCATEGORY WISE PRODUCT
const subCategoryWiseProductController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid Data",
      });
    }
    const subCategoryWisePro = await Product.find({ subCategory: id });

    if (!subCategoryWisePro || subCategoryWisePro.length == 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `SubCategory wise Product`,
      count: subCategoryWisePro.length,
      subCategoryWisePro: subCategoryWisePro,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// OWNER WISE PRODUCT
const ownerWiseProductController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid Data",
      });
    }
    const ownerWisePro = await Product.find({ owner: id });

    if (!ownerWisePro || ownerWisePro.length == 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Owner wise Product`,
      count: ownerWisePro.length,
      ownerWisePro: ownerWisePro,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// UPDATEPRODUCT
const updateProductController = async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid Data",
    });
  }
  if (req.body.sku || req.body.slug) {
    return res.status(400).json({
      success: false,
      message: "You cannot change sku or slug",
    });
  }

  const existingPro = await Product.findOne({ _id: id });

  const images = [...existingPro.images];

  req.files.map((item) => {
    images.push({
      url: item.path,
      isMain: false,
    });
  });

  existingPro.images = images;

  if (!existingPro) {
    return res.status(400).json({
      success: false,
      message: "Please create a product",
    });
  }
  await Product.findByIdAndUpdate(id, req.body, { new: true });
  if (req.body.isMain) {
    existingPro.images.map((item) => {
      item.isMain = false;
    });
    existingPro.images[req.body.isMain].isMain = true;
  }

  if (req.body.deleteImage) {
    // console.log(existingPro.images[req.body.deleteImage].isMain);
    existingPro.images[0].isMain = true;
    existingPro.images.splice(req.body.deleteImage, 1);
  }
  existingPro.save();
  res.status(200).json({
    success: true,
    message: "Product updated",
  });
};

// DELETE PRODUCT
const deleteProductController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid Data",
      });
    }
    const deletepro = await Product.findByIdAndDelete(id);

    if (!deletepro) {
      return res.status(400).json({
        success: false,
        message: "Product already deleted",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product Deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// BULKPRODUCTUPLOAD

const bulkProductUploadController = async (req, res) => {
  try {
    const { objects, errors } = await readSheet(req.file.path, {
      schema,
    });

    if (errors) {
      return res.status(400).json({
        success: false,
        message: "Excel parsing error",
        errors: errors,
      });
    }

    const products = objects.map((product) => {
      return {
        ...product,
        slug: product.slug
          ? product.slug
          : product.title.toLowerCase().split(" ").join("-"),
        sku: product.sku
          ? product.sku
          : `eco-${product.title.substring(0, 4)}-${Date.now()}`,
        images: [
          {
            url: product.images,
            isMain: false,
          },
        ],
      };
    });

    await Product.insertMany(products);

    res.status(201).json({
      success: true,
      message: "All product upload successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error : ${error.message}`,
    });
  }
};

// const exportProductsController = async (req, res) => {};

const ratingController = async (req, res) => {
  
}

module.exports = {
  createProductController,
  getAllProductController,
  categoryWiseProductController,
  subCategoryWiseProductController,
  ownerWiseProductController,
  updateProductController,
  deleteProductController,
  bulkProductUploadController,
  // exportProductsController,
  singleProductController,
  ratingController,
};
