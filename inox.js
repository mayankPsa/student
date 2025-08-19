const express = require("express")
const app = express()
const mongoose = require('mongoose')
const cors=require('cors')
const bcrypt=require('bcrypt')
const saltRounds=3;
const jwt=require('jsonwebtoken')



const JWT_SECRET='your_super_secret_jwt_key'



const PORT = 8000;
app.use(express.json());
app.use(cors());

app.use(express.urlencoded({ extended: false }));

mongoose
    .connect("mongodb://127.0.0.1:27017/usermanagement")
    .then(() => console.log("mongodb connected"))
    .catch((err) => console.log(err));


const RegistrationSchema = new mongoose.Schema({
    Roll_no: {
        type: String

    },
    student_name: {
        type: String
    },
    Father_name: {
        type: String
    },
    Date_of_birth: {
        type: Number
    },
    Mobile_no: {
        type: Number
    },
    Email_id: {
        type: String
    },
   Password: {
     type: String,
     required:true
  },

    course: {
        type: String
    },
    Address: {
        type: String
    },
    gender: {
        type: String,
        enum: ["Male", "Female"]
    }

});


async function hashPassword(plainPassword){
    try{
        const salt=await bcrypt.genSalt(saltRounds);
        const hashedPassword=await bcrypt.hash(plainPassword,salt);
        return hashedPassword;
    }catch(error){
        console.error("error hashing Password")
    }
}

const registration = mongoose.model("Registration", RegistrationSchema);



app.post("/api/signup", async(req,res) => {
   const body = req.body
     const hashedPWD=await hashPassword(body.Password);
try{
   if(
        !body.Roll_no||
        !body.student_name||
        !body.Father_name||
        !body.Date_of_birth||
        !body.Mobile_no||
        !body.Email_id||
        !body.Password||
        !body.course||
        !body.Address||
        !body.gender

     )
     {return res.status(400).json({msg:"all field are required"})}
       
   
      const detail= await registration.create({
        Roll_no      :body.Roll_no,
        student_name :body.student_name,
        Father_name  :body.Father_name,
        Date_of_birth:body.Date_of_birth,
        Mobile_no    :body.Mobile_no,
        Email_id     :body.Email_id,
        Password     :hashedPWD,
        course       :body.course,
        Address      :body.Address,
        gender       :body.gender


      })
      console.log("detail",detail)
      return res.status(200).json({msg:"success"},detail);
    }catch(err){
        console.log("err consider",err )
    }
})

 app.get("/api/signup", async (req, res) => {
    try{
    const Registration = await registration.find({})
         return res.json(Registration)
    }catch(err){
        console.log("error created")
    }
 })

 app.put("/api/other/:id", async (req, res) => {
    try{
   const { id } = req.params    
   const updatedstudent = await student.findByIdAndUpdate(id, req.body, { new: true, runvalidators: true })
   res.json(updatedstudent)
    }catch(err){
        console.log("updating error")
    }

 })

app.delete("/api/signup", async (req, res) => {
    try{
   const detail = await student.deleteOne(req.params.id)
   res.json(detail)
    }catch(err){
        console.log("updating error")
    }
 })

 /*app.post("/api/login",async (req,res)=>{
     const info={
     Email_id:req.body.Email_id,
     Password:req.body.Password
     }
     const detail=await student.findOne(info)
     console.log("data",detail)
     if(detail){
        return res.json("success")
     }else{
        return res.json("invalid")
     }

 })*/

 app.post("/api/login", async(req,res)=>{
    const {Email_id,Password}=req.body
    let body = req.body;

    console.log(body,".>>>>>")

    const user=await registration.findOne({Email_id});
  //  console.log()
    if(!user){
        return res.status(401).json({msg:"invalid email and Password"})
    
    }
    

    const isMatch=await bcrypt.compare(Password,user.Password)
    //console.log(Password)
   // console.log("true",isMatch)
        const token=jwt.sign({Email_id},JWT_SECRET)
    if(isMatch){
        return res.status(201).json({msg:"login successfully",token :token})
    }else{
        return res.status(400).json({msg:"invalid Password"})
    }


    // res.json({token})
 
 });

 const SurveySchema=new mongoose.Schema({
   
    Roll_no:{
        type:String
    },
    student_name:{
        type:String
    },
    Father_name:{
        type:String
    },
    Date_of_birth:{
        type:Number
    },
    Mobile_no:{
        type:Number
    },
    course:{
        type:String
    },
    Address:{
        type:String
    }
 });

 const survey=mongoose.model("survey", SurveySchema);

 app.post("/api/survey",async (req,res)=>{
    const body=req.body

    if(
        !body||
     
        !body.Roll_no||
        !body.student_name||
        !body.Father_name||
        !body.Date_of_birth||
        !body.Mobile_no||
        !body.course||
        !body.Address
    )
   { return res.status(400).json({msg:"all field are required"})}

   const inform=await survey.create({
 
    Roll_no:body.Roll_no,
    student_name:body.student_name,
    Father_name:body.Father_name,
    Date_of_birth:body.Date_of_birth,
    Mobile_no:body.Mobile_no,
    course:body.course,
    Address:body.Address
   })
   console.log("detail",inform)
   return res.status(200).json({msg:"success"},inform)
 });

 app.get("/api/survey",async(req,res)=>{
    const data=await survey.find({})
    return res.json(data)
 });

 app.put("/api/survey/:id",async(req,res)=>{
    try{
    const id=req.params.id;
    console.log(id)
    const update=req.body;
    console.log(update)
    const updatesurvey=await survey.findByIdAndUpdate(id,update,{new:true});
    return res.json(updatesurvey);
    }
    catch(err){console.log("updating err",err)}
    
 })

 app.delete("/api/survey/:id", async(req,res)=>{
    
    try{
        let id=req.params.id;
        const inform=await survey.findByIdAndDelete(id);
    return res.json(inform)
    }catch(err){
        console.log(err)
    }

 })



app.listen(PORT, () => console.log(`server started at PORT:${PORT}`))