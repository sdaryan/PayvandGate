// Isolate the logging transport; unit tests must not write rotated log files.
const id = require.resolve('../dist/logger');
require.cache[id] = {id, filename:id, loaded:true, exports:{__esModule:true, default:{info(){},error(){}}}};
