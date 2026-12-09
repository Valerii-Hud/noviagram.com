import { useState } from 'react';

import Posts from '../../components/common/Posts';

const HomePage = () => {
  const [feedType, setFeedType] = useState('all');

  return (
    <>
      <div className="flex-[4_4_0] mr-auto border-r border-gray-700 min-h-screen">
        <div className="flex w-full border-b border-gray-700">
          <div
            className={
              'flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 cursor-pointer relative'
            }
            onClick={() => setFeedType('all')}
          >
            Dla Ciebie
            {feedType === 'all' && (
              <div className="absolute bottom-0 w-10  h-1 rounded-full bg-primary"></div>
            )}
          </div>
          <div
            className="flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 cursor-pointer relative"
            onClick={() => setFeedType('following')}
          >
            Obserwowane
            {feedType === 'following' && (
              <div className="absolute bottom-0 w-10  h-1 rounded-full bg-primary"></div>
            )}
          </div>
        </div>

        <Posts feedType={feedType} />
      </div>
    </>
  );
};
export default HomePage;
