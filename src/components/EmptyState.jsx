import { FiInbox } from 'react-icons/fi';

export default function EmptyState({ message = 'Nothing here yet.', action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <FiInbox size={24} className="text-gray-500" />
      </div>
      <p className="text-gray-400 text-sm max-w-xs">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
