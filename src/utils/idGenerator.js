let globalIdCounter = 1;

const generateUniqueId = () => {
    return globalIdCounter++;
};

module.exports = { generateUniqueId };