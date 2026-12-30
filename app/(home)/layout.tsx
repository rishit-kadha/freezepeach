import type { Metadata } from "next";
import { Pacifico , Roboto , Road_Rage } from "next/font/google";
import "../globals.css";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
});

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",

});

const roadRage = Road_Rage({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-road-rage",
});

export const metadata: Metadata = {
  title: "FreezePeach",
  description: "Discontinued prototype for the former FreezePeach social network. This archive does not power the current service at https://www.freezepeach.in/.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${pacifico.variable} ${roboto.variable} ${roadRage.variable} antialiased min-h-screen`}>
      <body className="">
        <Navbar />
      <div className='flex min-h-screen'>
      <Sidebar/> 
      <div className='w-full border-l-2 border-r-2 border-gray-300'>
        {children}
      </div>
      </div>
      </body>
    </html>
  );
}
