"use client"
import React, { useEffect } from 'react'

const LoginPage = () => {
  useEffect(() => {
      const callbackUrl = window.location.pathname;
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
    }, []);
  
  return (
    <div>Leading to Sign In Page</div>
  )
}

export default LoginPage