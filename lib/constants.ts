interface PostCardProps {
  heading: string;
  content: string;
  by?: string;
}
const homeSections: PostCardProps[] = [
  {
    heading: "Vision",
    content:
      "To create a safe and open space where individuals can express their opinions without fear of judgment or repercussion. We believe in the power of free speech and the importance of diverse perspectives in fostering understanding and growth within communities.",
  },
  {
    heading: "Mission",
    content:
      "Our mission is to provide a user-friendly and secure platform that encourages honest and respectful dialogue. We are committed to protecting user anonymity while promoting a culture of empathy and constructive conversation.",
  },
  {
    heading: "Features",
    content:
      "Anonymous posting capabilities, community moderation tools, and a user-friendly interface designed for accessibility. We prioritize user opinions and content over fame and recognition, creating a space where ideas matter more than identity.",
  },
  {
    heading: "Reach Out and Help for the Cause",
    content:
      "Join us in making a difference. Whether it's through volunteering, donating, or spreading awareness, every action counts. Together, we can create a positive impact in our communities and beyond. This project is led by a single person so I can't do it alone, but I'm grateful for any support you can offer.",
    by: "FreezePeach",
  },
];
export { homeSections };
// texts are test-gray-500
// headings are text-[#F4A896]
// Freeze is text-[#8ECDF2]
// lighter texts are text-gray-400
// lighter peach is #ffe2dc