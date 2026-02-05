'use client'
import { useParams } from 'next/navigation'
import React from 'react'

const User = () => {
  const {id} = useParams()
  return (
    <div>User {id}</div>
  )
}

export default User