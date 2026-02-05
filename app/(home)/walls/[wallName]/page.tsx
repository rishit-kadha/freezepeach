import React from 'react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
const Wall = () => {
  const { wallName } = useParams()
  //validiate wallName

  return (
    <div>Wall: {wallName}</div>
  )
}

export default Wall