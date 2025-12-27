import { MdEmail } from "react-icons/md";
import { FaFacebook } from "react-icons/fa";
import IconWithText from "../common/IconWithText";

const Footer = () => {
    const contactItems = [
        { icon: MdEmail, text: "@gmail.com" },
        { icon: FaFacebook, text: "facebook.com" },
    ];

    return (
        <footer className="bg-[#1f1f4e] text-white p-4">
            <div className="flex flex-row flex-wrap justify-around items-start gap-4">
                {/* Contact us */}
                <div className="space-y-1 min-w-[150px]">
                    <h3 className="font-bold text-base">Contact us</h3>
                    {contactItems.map((item, index) => (
                        <IconWithText
                            key={index}
                            icon={item.icon}
                            text={item.text}
                            iconClass="text-white w-5 h-5"
                            textClass="text-gray-300 text-sm"
                        />
                    ))}
                </div>

                {/* Info */}
                <div className="space-y-1 min-w-[150px]">
                    <h3 className="font-bold text-base text-center">Info</h3>
                    <p className="text-gray-300 text-center text-sm">blog.com</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
