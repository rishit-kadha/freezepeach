import Link from 'next/link'
import React from 'react'
import Search from './Search'
import Image from 'next/image'

const Navbar = () => {
  return (
    
    <header className='text-gray-500 border-b-2 border-gray-300 '>
      <nav className="flex justify-between items-center p-4 h-16">
        <Link href="/"><h1 className="text-pacifico text-4xl text-[#F4A896]"><span className="text-[#8ECDF2]">Freeze</span>Peach</h1></Link>
        <Search/>
        <div className="space-x-4 flex items-center">
          <Link href="/messages" className="p-2 hover:bg-gray-200 rounded-full transition"><Image src="/comment.png" alt="messages" width={28} height={28} className="shrink-0"/></Link>
          <Link href="/create-post" className="p-2 hover:bg-gray-200 rounded-full transition"><Image src="/add.png" alt="create post" width={24} height={24} className="shrink-0"/></Link>
          <Link href="/notifications" className="p-2 hover:bg-gray-200 rounded-full transition"><Image src="/bell.png" alt="notifications" width={24} height={24} className="shrink-0"/></Link>
          <Link href="/me" className="p-2 hover:bg-gray-200 rounded-full transition"><Image src="/user.png" alt="user" width={32} height={32} className="shrink-0"/></Link>
        </div>
      </nav>
    </header>
  )
}

export default Navbar