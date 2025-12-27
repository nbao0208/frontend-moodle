const IconWithText = ({ icon: Icon, text, iconClass = '', textClass = '' }) => (
    <div className="flex items-center space-x-2">
        <Icon className={iconClass} />
        <span className={textClass}>{text}</span>
    </div>
);

export default IconWithText;
