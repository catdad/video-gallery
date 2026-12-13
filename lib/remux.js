const { Transform } = require('node:stream');
const { map: videoTools } = require('video-tools');

const remux = ({ file }) => {
  const stream = new Transform({
    transform: (chunk, enc, cb) => {
      cb(null, chunk);
    }
  });

  // roughly, does this:
  // ffmpeg -i "${file}" -c copy -movflags frag_keyframe+empty_moov+default_base_moof -f mp4 pipe:1
  const promise = videoTools.x264({
    input: file,
    output: 'pipe:1',
    stdout: stream,
    // no width/height: no scale filter, so the video stream is copied untouched
    video: 'copy',
    // re-encode audio only: cheap, and works even if the camera records
    // G.711/PCM audio, which MP4 can't hold
    audio: 'aac',
    threads: 1,
    movflags: ['frag_keyframe', 'empty_moov', 'default_base_moof']
  });

  return { promise, stream };
};

module.exports = { remux };
