const express = require("express");
const multer = require("multer");
const { database_connection } = require("./DbConnection/db_connection");
const MallResult = require("./models/MallResult");
const csv = require("csv-parser");
const fs = require("fs");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

database_connection();

const uploads = multer({ dest: "uploads/" });






const readCSV = async (filePath) => {
  const results = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        results.push(row);   
      })
      .on("end", () => resolve(results))
      .on("error", (err) => reject(err));
  });
};

const normalize = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")   
    .replace(/\s+/g, " ")          
    .trim();
};

const isBrandInStore = (storeName, brand) => {
  if (!storeName || !brand) return false;

  const store = normalize(storeName);
  const b = normalize(brand);

 
  if (b.includes(" ")) {
    return store.includes(b);
  }

 
  const storeWords = store.split(" ");
  return storeWords.includes(b);
};

app.post(
  "/upload",
  uploads.fields([
    { name: "mall", maxCount: 1 },
    { name: "giftcards", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      if (!req.files?.mall || !req.files?.giftcards) {
        return res.status(400).json({ msg: "Both files are required" });
      }

      const mallFilePath = req.files.mall[0].path;
      const giftFilePath = req.files.giftcards[0].path;

      let mallData;
      try {
        mallData = JSON.parse(fs.readFileSync(mallFilePath, "utf8"));
      } catch {
        return res.status(400).json({ msg: "Invalid Mall JSON file" });
      }

   
      const giftData = await readCSV(giftFilePath);

      
      const brandMap = {};
      giftData.forEach((row, index) => {
        if (row.name) {
          brandMap[row.name.trim()] = index + 1; 
        }
      });

      const brands = Object.keys(brandMap);
      const output = [];

      for (const mall of mallData) {
        if (!mall.Name || !Array.isArray(mall.directory)) continue;

        const products = [];
        const usedBrands = new Set();

        for (const storeName of mall.directory) {
          if (typeof storeName !== "string") continue;

          for (const brand of brands) {
            if (
              isBrandInStore(storeName, brand) &&
              !usedBrands.has(brand)
            ) {
              usedBrands.add(brand);

              products.push({
                brand,
                productId: brandMap[brand],
                storeName
              });
            }
          }
        }

        if (products.length > 0) {
          output.push({
            mall: mall.Name,
            city: mall.City,
            state: mall.State,
            products
          });
        }
      }

    //   console.log("TOTAL MALLS TO SAVE:", output.length);

      if (output.length === 0) {
        return res.status(400).json({
          msg: "Still no matches — check CSV brand names"
        });
      }

      

      await MallResult.insertMany(output);

     

      res.json({
        message: "Processed & Saved Successfully",
        totalMallsSaved: output.length
      });

    } catch (err) {
      console.error("ERROR:", err);
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  }
);


const PORT = process.env.PORT || 1000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
