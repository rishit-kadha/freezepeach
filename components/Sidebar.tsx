'use client'
import React from 'react'
import Link from 'next/link'
import Image from 'next/image';
const Sidebar = () => {
  const [isOpen , setIsOpen] = React.useState(true);
  return (
    <div className='h-full p-4 px-6 relative text-gray-500'>
      {
        isOpen && 
          <nav className='flex flex-col w-56 gap-2'>
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 hover:bg-[#ffe2dc] rounded-sm transition"
            >
            <Image src="/home.png" alt="Home" width={20} height={20} className="shrink-0"
            />
            <span className="leading-none">Home</span>
          </Link>

            <Link href="/explore" className='flex items-center gap-2 px-4 py-2 hover:bg-[#ffe2dc] rounded-sm transition'>
            <Image src="/explore.png" alt="Explore" width={20} height={20}  className='shrink-0'/> <span className="leading-none">Explore</span></Link>
            <Link href="/popular" className='flex items-center gap-2 px-4 py-2 hover:bg-[#ffe2dc] rounded-sm transition'>
            <Image src="/popular.png" alt="Popular" width={20} height={20} className='shrink-0' /> <span className="leading-none">Popular</span></Link>
            <div className='border-t border-gray-300 w-full my-2'></div>
            <Link href="/support" className='flex items-center gap-2 px-4 py-2 hover:bg-[#ffe2dc] rounded-sm transition'>
            <Image src="/support.png" alt="Support Us" width={20} height={20} className='shrink-0' /> <span className="leading-none">Support Us &lt;3</span></Link>
            <Link href="/about" className='flex items-center gap-2 px-4 py-2 hover:bg-[#ffe2dc] rounded-sm transition'><Image src="/info.png" alt="About" width={20} height={20} className='shrink-0' /> <span className="leading-none">About</span></Link>
          </nav>
      }

          <button onClick ={()=>{setIsOpen(!isOpen)}} className='absolute top-4 -right-4.25 z-2  p-2 bg-white border-2 border-gray-300 rounded-full'><Image src="/dots-horizontal.png" alt="Collapse" width={16} height={16} /></button>
    </div>
  )
}

export default Sidebar