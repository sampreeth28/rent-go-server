const mongoose = require('mongoose')

const connectionString = process.env.DBCONNECTIONSTRING

mongoose.connect(connectionString).then(()=>{
    console.log("Database connected");
}).catch((err)=>{
    console.log("Db connection failed");
    console.log(err);
})

