import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import ReCAPTCHA from "react-google-recaptcha";
import axios from 'axios';
import Navbar from './Navbar';

const RegisterEvent = () => {
  const { eventName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const captchaRef = useRef()
  const upcomingEvents = location.state?.upcomingEvents || [];
  const reCapchaCode = "6Lepo4kqAAAAAB8rD-xFsIa7Wr3wzDiwGGp_QP3u"
  const [recapchaValue, setRecapchaValue] = useState('')
  const [formData, setFormData] = useState({
    eventName: eventName || (upcomingEvents.length > 0 ? upcomingEvents[0].title : ''),
    name: '',
    email: '',
    rollNumber: '',
    department: 'CSE',
    year: '',
    phoneNumber: '',
    recapchaCode: ''
  });

  useEffect(() => {
    if (eventName) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        eventName
      }));
    }
  }, [eventName]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      
      if (!recapchaValue) {
        alert('Please verify that you are not a robot');
        return;
      }
      // setFormData({ ...formData, captchaToken: recapchaValue })
      const response = await axios.post('http://localhost:4003/register-event', {
        ...formData,
        captchaToken: recapchaValue
      });
      // captchaRef.current.reset()
      alert(response.data.msg);
      navigate("/")

    } catch (error) {
      alert('Registration failed! ' + error.response?.data?.msg || error.message);
    }
    captchaRef.current.reset()
  };

  const onChange = (code) => {
    setRecapchaValue(code)
  }

  return (
    <>
      <div className="outerhero">
        <Navbar data-aos="fade-up" data-aos-duration="3000" showOnlyLogo={true} />


      </div>
      <div className="registereventout">
        <div className="registerContainer">
          <h2 className="registerTitle">Register for <span className="reddo">Event</span> </h2>
          <form className="registerForm" onSubmit={handleSubmit}>
            <label className="registerLabel">Select Event</label>
            <select
              name="eventName"
              value={formData.eventName}
              onChange={handleChange}
              className="registerSelect"
              required
            >
              {upcomingEvents.map((event, index) => (
                <option key={index} value={event.title}>
                  {event.title}
                </option>
              ))}
            </select>

            <label className="registerLabel">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="registerInput"
              required
            />

            <label className="registerLabel">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="registerInput"
              required
            />

            <label className="registerLabel">Roll Number</label>
            <input
              type="text"
              name="rollNumber"
              value={formData.rollNumber}
              onChange={handleChange}
              className="registerInput"
              required
            />

            <label className="registerLabel">Department</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="registerSelect"
            >
              <option value="CSE">CSE</option>
              <option value="CSE-AI">CSE-AI</option>
              <option value="Design">Design</option>
              <option value="Civil">Civil</option>
              <option value="Electrical">Electrical</option>
              <option value="B Pharma">B Pharma</option>
              <option value="Management">Management</option>
            </select>

            <label className="registerLabel">Year</label>
            <input
              type="text"
              name="year"
              value={formData.year}
              onChange={handleChange}
              className="registerInput"
              required
            />

            <label className="registerLabel">Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="registerInput"
              required
            />

            <ReCAPTCHA
              sitekey={reCapchaCode}
              onChange={onChange}
              ref={captchaRef}
            />,
            <button type="submit" className="registerButton">Register</button>
          </form>
        </div>
      </div>
    </>
  );
};

export default RegisterEvent;