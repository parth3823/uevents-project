const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const axios = require('axios'); // Import axios for captcha verification
const User = require('./Models/userModel');
const Event = require('./Models/eventModel');
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/uevents');

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

const TURNSTILE_SECRET_KEY = '0x4AAAAAAAjqz9FYZYQjzI7o2lALBRu5pe4'; // Replace with your secret key
const JWT_SECRET_KEY = "LKjsdfkjlJ$LKjq34kj2jkJLKJLKFDJSL";

// Function to verify Turnstile CAPTCHA token
const verifyTurnstile = async (token) => {
  try {
    const response = await axios.post(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      `secret=${TURNSTILE_SECRET_KEY}&response=${token}`,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    return response.data.success; // Return true if verification is successful
  } catch (error) {
    console.error('Error verifying Turnstile CAPTCHA:', error);
    return false; // Return false if verification fails
  }
};

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  console.log("username: " + username)
  console.log("password: " + password)
  const user = await User.findOne({ name: username });
  console.log("User: ", user);

  if (!user) {
    return res.status(404).send({ msg: 'User does not exist' });
  }

  const result = await bcrypt.compare(password, user.password)
  if (!result) {
    res.status(401).send({ msg: 'User exists but password is incorrect' });
  }

  const token = await jwt.sign({ username: username}, JWT_SECRET_KEY,{expiresIn: "24h"})

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24,
    secure: false
  })

  return res.status(200).send({ msg: 'Login Successful' })

  //   if (user.password === password) {
  //     res.status(200).send({ msg: 'User exists and password is correct' });
  //   } else {
  //     res.status(401).send({ msg: 'User exists but password is incorrect' });
  //   }
  // } else {

  // }
});

app.post('/signup', async (req, res) => {
  const { username, password, email, phoneNumber, rollNumber, year, name, department } = req.body;
  const user = await User.findOne({ name: username });
  if (user) {
    return res.status(409).send({ msg: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const savedUser = await User.create({
    name, username, password: hashedPassword, email, phoneNumber, rollNumber, year, department
  })
  if (!savedUser) {
    return res.status(401).send({ msg: 'Error in Registration' });
  }
  res.status(201).send({ msg: 'User created' });
});

app.post('/register-event', async (req, res) => {
  const {
    eventName,
    name,
    email,
    rollNumber,
    department,
    year,
    phoneNumber,
    captchaToken, // The token sent from the frontend
  } = req.body;

  // Verify Turnstile CAPTCHA
  // const isCaptchaValid = await verifyTurnstile(captchaToken);
  const secret = "6Lepo4kqAAAAACmUMYNcBR09bXcUR3BDJH7bmEhC"

  const url = `https://www.google.com/recaptcha/api/siteverify?secret=${secret}&response=${captchaToken}`

  console.log("url: " + url)

  const response = await axios.post(url)

  console.log("Response: ", response)
  if (!response.data.success) {
    console.log(JSON.stringify(response.data))
    return res.status(200).json({ msg: "Invalid request" })
  }

  try {
    // If CAPTCHA is valid, create event registration
    await Event.create({
      eventName,
      user: {
        name,
        email,
        rollNumber,
        department,
        year,
        phoneNumber,
      },
    });

    res.status(201).send({ msg: 'Registration successful' });
  } catch (error) {
    console.log("Error: ", error)
    res.status(500).send({ msg: 'Registration failed', error });
  }
});

app.get('/', (req, res) => {
  res.send('hello');
});

app.listen(4003, () => {
  console.log('Server started on port 4003');
});
