const dns = require('dns').promises;
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("MongoDB connected"))
.catch(err=>console.log(err));

/* PRODUCT SCHEMA*/

const productSchema = new mongoose.Schema({

    productName:{
        type:String,
        required:true
    },

    productCode:{
        type:String,
        required:true,
        unique:true
    },

    category:{
        type:String,
        enum:['Electronics','Clothing','Food','Furniture'],
        required:true
    },

    supplierName:{
        type:String,
        required:true
    },

    quantityInStock:{
        type:Number,
        min:0,
        required:true
    },

    reorderLevel:{
        type:Number,
        min:1,
        required:true
    },

    unitPrice:{
        type:Number,
        min:1,
        required:true
    },

    manufactureDate:{
        type:Date,
        required:true
    },

    productType:{
        type:String,
        enum:['Perishable','Non-Perishable'],
        required:true
    },

    status:{
        type:String,
        enum:['Available','Out of Stock'],
        default:'Available'
    }

},{timestamps:true});

const Product = mongoose.model("Product",productSchema);


/* ROUTES*/

// Add product
app.post('/products', async(req,res)=>{
    try{
        const product = new Product(req.body);
        await product.save();
        res.status(201).json(product);
    }catch(err){
        res.status(400).json({error:err.message});
    }
});

// Get all products
app.get('/products', async(req,res)=>{
    try{
        const products = await Product.find();
        res.json(products);
    }catch(err){
        res.status(500).json({error:err.message});
    }
});

// Get product by id
app.get('/products/:id', async(req,res)=>{
    try{
        const product = await Product.findById(req.params.id);

        if(!product){
            return res.status(404).json({error:"Product not found"});
        }

        res.json(product);

    }catch(err){
        res.status(500).json({error:err.message});
    }
});

// Update product
app.put('/products/:id', async(req,res)=>{
    try{

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true,runValidators:true}
        );

        if(!product){
            return res.status(404).json({error:"Product not found"});
        }

        res.json(product);

    }catch(err){
        res.status(400).json({error:err.message});
    }
});

// Delete product
app.delete('/products/:id', async(req,res)=>{
    try{

        const product = await Product.findByIdAndDelete(req.params.id);

        if(!product){
            return res.status(404).json({error:"Product not found"});
        }

        res.json({message:"Product deleted"});

    }catch(err){
        res.status(500).json({error:err.message});
    }
});

// Search product by name
app.get('/products/search', async(req,res)=>{
    try{

        const {name} = req.query;

        const products = await Product.find({
            productName:{ $regex:name , $options:'i'}
        });

        res.json(products);

    }catch(err){
        res.status(500).json({error:err.message});
    }
});

// Filter by category
app.get('/products/category', async(req,res)=>{
    try{

        const {cat} = req.query;

        const products = await Product.find({
            category:cat
        });

        res.json(products);

    }catch(err){
        res.status(500).json({error:err.message});
    }
});


app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
});