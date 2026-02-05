import Image from 'next/image'
import React from 'react'

const Search = () => {
  return (
    <div className='flex items-center border-2 border-gray-300 rounded-full h-12 w-lg px-2'>
      <Image src="/fp.png" alt="FreezePeach" width={20} height={20} className="inline-block mr-2"/>
      <input type="text" placeholder="Search..." className="px-2 py-1 border-0 focus:outline-none text-gray-500 w-full"  />
      <Image src="/search-icon.png" alt="Search" width={16} height={16} className="inline-block ml-2"/>
    </div>
  )
}

export default Search