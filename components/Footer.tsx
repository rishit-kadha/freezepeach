
import Link  from 'next/link'
const Footer = () => {
  return (
    <footer className='flex flex-col items-center justify-center'>
      <nav className='w-lg flex justify-between'>
        <Link href="/" className="text-gray-500 hover:text-[#F4A896] transition">FreezePeach</Link>
        <Link href="/privacy" className="text-gray-500 hover:text-[#F4A896] transition">Privacy</Link>
        <Link href="/terms" className="text-gray-500 hover:text-[#F4A896] transition">Terms</Link>
        <Link href="/contact" className="text-gray-500 hover:text-[#F4A896] transition">Contact</Link>
        <Link href="/help" className="text-gray-500 hover:text-[#F4A896] transition">Help</Link>
      </nav>
    <div className="text-gray-400 mt-2 h-32 flex justify-between w-lg">
      <div className=''>{"© 2026 FreezePeach"}</div> 
      <div className=''>{"Made in India with <3"}</div>
    </div>
    </footer>
  )
}

export default Footer