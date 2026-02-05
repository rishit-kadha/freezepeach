
interface PostCardProps {
  heading: string;
  content: string;
  by?: string;
}
const PostCard = ({ heading, content, by }: PostCardProps) => {
  return (
    <div className="post-card">
      <h1 className="text-xl text-[#F4A896] py-2">{heading}</h1>
      <p className="text-gray-500">{content}</p>
      <div className="flex items-center justify-end">
              {by && <p className="text-gray-400 mt-8">— {by}</p>}
      </div>


      <div className="tape tape-left">
        <span />
        <span />
      </div>

      <div className="tape tape-right">
        <span />
        <span />
      </div>
    </div>
  );
};


export default PostCard;