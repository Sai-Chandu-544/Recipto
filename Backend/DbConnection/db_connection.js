const mongoose = require('mongoose');

require('dotenv').config()


 const database_connection=()=>{
    try{
      const connection=  mongoose.connect(process.env.DB_URL)
      if(connection){   
        console.log("Connected to MongoDB")
      }else{
        console.log("Failed to connect to MongoDB")
      }
    }catch(err){
        console.log("Error connecting to MongoDB:", err)
    }

}

module.exports={database_connection}
