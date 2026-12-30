import Footer from "@/components/Footer"
import PostCard from "@/components/PostCard"
import { homeSections } from "@/lib/constants"
import Link from "next/link"
const About = () => {
  return (
    <section className=" w-full min-h-screen flex flex-col p-4 space-y-8 items-center">

      <div className="flex flex-col items-center justify-center">
      <Link href="/">
            <h1 className="text-pacifico text-4xl text-[#F4A896]"><span className="text-[#8ECDF2]">Freeze</span>Peach</h1>
      </Link>

      <p className="text-roboto mt-2 text-gray-400">Discontinued prototype for the former FreezePeach social network. This archive does not power the current service at https://www.freezepeach.in/.</p>

      </div>


    <section className="max-w-4xl grid-cols-2 md:grid gap-4 w-full">
      {homeSections.map((element) => (<div className="m-8" key={element.heading} >
        <PostCard {...element} />
      </div>))}
    </section>
    <Footer/>
    </section>
  )
}

export default About