// Die Reihenfolge der Level und Steine gehört zum Format der Spielstände.
(() => {
  'use strict';
  const levels = [
    {"id":1,"pieceCount":3,"pieces":[{"shape":"yellow","rot":5,"di":0,"dj":7},{"shape":"tri3","rot":3,"di":2,"dj":5},{"shape":"bar","rot":4,"di":2,"dj":4}],"target":[[0,6,1],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[1,6,0],[1,6,1],[1,7,0],[2,2,1],[2,3,0],[3,1,1],[3,2,0],[4,0,1],[4,1,0]]},
    {"id":2,"pieceCount":3,"pieces":[{"shape":"diamond4","rot":0,"di":2,"dj":2},{"shape":"yellow","rot":3,"di":5,"dj":2},{"shape":"blue","rot":0,"di":-1,"dj":2}],"target":[[0,4,1],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[2,2,0],[2,2,1],[2,3,0],[3,1,1],[3,2,0],[4,0,1],[4,1,0],[4,1,1],[5,0,0]]},
    {"id":3,"pieceCount":3,"pieces":[{"shape":"tri3","rot":3,"di":3,"dj":2},{"shape":"blue","rot":3,"di":6,"dj":4},{"shape":"hook4","rot":3,"di":2,"dj":2}],"target":[[0,1,1],[1,0,1],[1,1,0],[1,1,1],[2,0,1],[2,1,0],[2,1,1],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[4,1,0]]},
    {"id":4,"pieceCount":3,"pieces":[{"shape":"hook4","rot":0,"di":3,"dj":0},{"shape":"tri3","rot":5,"di":1,"dj":2},{"shape":"blue","rot":3,"di":3,"dj":5}],"target":[[0,1,0],[0,1,1],[0,2,0],[0,2,1],[1,1,1],[1,2,0],[2,1,0],[2,1,1],[3,0,0],[3,0,1],[3,1,0],[4,0,0]]},
    {"id":5,"pieceCount":3,"pieces":[{"shape":"hook4","rot":0,"di":3,"dj":0},{"shape":"yellow","rot":0,"di":1,"dj":1},{"shape":"diamond4","rot":1,"di":4,"dj":1}],"target":[[0,2,1],[1,1,0],[1,1,1],[1,2,0],[2,0,1],[2,1,0],[2,2,0],[2,2,1],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[4,0,0]]},
    {"id":6,"pieceCount":3,"pieces":[{"shape":"bar","rot":0,"di":1,"dj":1},{"shape":"blue","rot":3,"di":5,"dj":4},{"shape":"yellow","rot":2,"di":2,"dj":4}],"target":[[0,3,1],[0,4,0],[0,4,1],[0,5,0],[0,5,1],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[1,4,0],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[3,1,0]]},
    {"id":7,"pieceCount":3,"pieces":[{"shape":"bar","rot":2,"di":4,"dj":3},{"shape":"blue","rot":5,"di":-1,"dj":6},{"shape":"yellow","rot":2,"di":7,"dj":1}],"target":[[0,3,1],[1,3,0],[1,3,1],[2,3,0],[2,3,1],[3,3,0],[3,3,1],[3,4,0],[4,3,0],[4,3,1],[5,0,1],[5,1,0],[5,1,1],[5,2,0],[5,2,1],[5,3,0],[6,1,0]]},
    {"id":8,"pieceCount":3,"pieces":[{"shape":"tri3","rot":5,"di":0,"dj":3},{"shape":"hook4","rot":4,"di":2,"dj":3},{"shape":"bar","rot":5,"di":3,"dj":1}],"target":[[0,2,1],[1,2,0],[1,2,1],[2,1,0],[2,1,1],[2,2,0],[3,0,1],[3,1,0],[4,0,0],[4,0,1],[5,0,0],[5,0,1],[6,0,0]]},
    {"id":9,"pieceCount":3,"pieces":[{"shape":"yellow","rot":1,"di":2,"dj":1},{"shape":"blue","rot":1,"di":4,"dj":-1},{"shape":"tri3","rot":3,"di":3,"dj":2}],"target":[[0,2,0],[0,2,1],[0,4,1],[0,5,0],[1,1,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[1,4,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0]]},
    {"id":10,"pieceCount":3,"pieces":[{"shape":"yellow","rot":4,"di":1,"dj":5},{"shape":"bar","rot":0,"di":2,"dj":0},{"shape":"blue","rot":1,"di":4,"dj":-4}],"target":[[0,1,1],[0,2,0],[0,3,1],[1,0,0],[1,0,1],[1,1,0],[1,3,0],[1,3,1],[1,4,0],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1]]},
    {"id":11,"pieceCount":4,"pieces":[{"shape":"bar","rot":5,"di":1,"dj":3},{"shape":"green","rot":0,"di":3,"dj":3},{"shape":"yellow","rot":4,"di":1,"dj":3},{"shape":"hook4","rot":2,"di":5,"dj":0}],"target":[[0,1,1],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[3,0,0],[3,0,1],[3,1,0],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[4,0,0],[4,2,0],[4,3,0],[4,3,1]]},
    {"id":12,"pieceCount":4,"pieces":[{"shape":"green","rot":4,"di":1,"dj":4},{"shape":"blue","rot":3,"di":3,"dj":4},{"shape":"bar","rot":0,"di":0,"dj":3},{"shape":"tri3","rot":5,"di":2,"dj":3}],"target":[[0,0,0],[0,0,1],[0,1,0],[0,1,1],[0,3,0],[0,3,1],[0,4,0],[0,4,1],[0,5,0],[0,5,1],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[1,3,0],[2,1,1],[2,2,0],[2,2,1],[3,2,0],[3,2,1]]},
    {"id":13,"pieceCount":4,"pieces":[{"shape":"bar","rot":1,"di":5,"dj":0},{"shape":"blue","rot":2,"di":7,"dj":2},{"shape":"yellow","rot":0,"di":3,"dj":3},{"shape":"hook4","rot":4,"di":2,"dj":3}],"target":[[0,4,1],[1,4,0],[1,4,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[3,1,0],[3,1,1],[3,2,0],[3,3,0],[3,3,1],[3,4,0],[4,0,1],[4,1,0],[4,2,1],[4,3,0]]},
    {"id":14,"pieceCount":4,"pieces":[{"shape":"bar","rot":4,"di":2,"dj":4},{"shape":"green","rot":1,"di":2,"dj":3},{"shape":"tri3","rot":0,"di":2,"dj":4},{"shape":"blue","rot":2,"di":9,"dj":3}],"target":[[0,4,1],[0,5,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[2,2,1],[2,3,0],[2,4,0],[2,4,1],[2,5,0],[2,5,1],[3,1,1],[3,2,0],[3,5,0],[3,5,1],[4,0,1],[4,1,0],[4,4,1],[4,5,0]]},
    {"id":15,"pieceCount":4,"pieces":[{"shape":"yellow","rot":4,"di":3,"dj":4},{"shape":"diamond4","rot":0,"di":2,"dj":1},{"shape":"blue","rot":0,"di":2,"dj":1},{"shape":"bar","rot":5,"di":0,"dj":1}],"target":[[0,0,1],[1,0,0],[1,0,1],[1,2,1],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[3,0,0],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[4,2,0],[4,2,1],[4,3,0],[4,3,1],[4,4,0],[4,4,1]]},
    {"id":16,"pieceCount":4,"pieces":[{"shape":"hook4","rot":0,"di":2,"dj":2},{"shape":"tri3","rot":5,"di":2,"dj":2},{"shape":"green","rot":0,"di":0,"dj":2},{"shape":"bar","rot":2,"di":6,"dj":0}],"target":[[0,2,0],[0,2,1],[0,3,0],[0,3,1],[1,2,0],[1,2,1],[2,0,1],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[4,0,0],[4,0,1],[5,0,0]]},
    {"id":17,"pieceCount":4,"pieces":[{"shape":"green","rot":3,"di":2,"dj":4},{"shape":"bar","rot":5,"di":0,"dj":5},{"shape":"blue","rot":4,"di":0,"dj":7},{"shape":"tri3","rot":3,"di":4,"dj":3}],"target":[[0,3,0],[0,3,1],[0,4,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[2,1,1],[2,2,0],[2,2,1],[2,4,0],[2,4,1],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,4,0]]},
    {"id":18,"pieceCount":4,"pieces":[{"shape":"diamond4","rot":2,"di":5,"dj":3},{"shape":"bar","rot":5,"di":2,"dj":5},{"shape":"yellow","rot":5,"di":3,"dj":2},{"shape":"green","rot":2,"di":3,"dj":5}],"target":[[0,5,1],[0,6,1],[1,5,0],[1,5,1],[1,6,0],[2,4,1],[2,5,0],[3,1,1],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[4,0,0],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,3,0],[4,4,0],[4,4,1],[5,4,0]]},
    {"id":19,"pieceCount":4,"pieces":[{"shape":"diamond4","rot":1,"di":6,"dj":2},{"shape":"green","rot":0,"di":2,"dj":3},{"shape":"yellow","rot":0,"di":4,"dj":1},{"shape":"blue","rot":0,"di":-1,"dj":1}],"target":[[0,3,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[3,2,1],[3,3,0],[3,3,1],[4,1,0],[4,1,1],[4,2,0],[4,3,0],[4,3,1],[5,0,1],[5,1,0],[5,2,1],[5,3,0]]},
    {"id":20,"pieceCount":4,"pieces":[{"shape":"bar","rot":3,"di":3,"dj":3},{"shape":"tri3","rot":4,"di":1,"dj":5},{"shape":"green","rot":4,"di":0,"dj":3},{"shape":"hook4","rot":3,"di":4,"dj":4}],"target":[[0,0,1],[0,1,0],[0,1,1],[0,2,0],[1,0,1],[1,1,0],[1,3,1],[1,4,0],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[3,2,1],[3,3,0],[3,3,1]]},
    {"id":21,"pieceCount":5,"pieces":[{"shape":"green","rot":0,"di":3,"dj":2},{"shape":"bar","rot":0,"di":3,"dj":4},{"shape":"tri3","rot":5,"di":1,"dj":3},{"shape":"hook4","rot":1,"di":5,"dj":0},{"shape":"yellow","rot":2,"di":2,"dj":2}],"target":[[0,1,1],[0,2,0],[0,2,1],[0,3,0],[0,3,1],[1,2,0],[1,2,1],[2,2,0],[2,2,1],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[3,6,0],[3,6,1],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,2,1]]},
    {"id":22,"pieceCount":5,"pieces":[{"shape":"red","rot":4,"di":3,"dj":3},{"shape":"tri3","rot":0,"di":2,"dj":0},{"shape":"hook4","rot":2,"di":6,"dj":1},{"shape":"blue","rot":1,"di":4,"dj":-3},{"shape":"yellow","rot":4,"di":6,"dj":2}],"target":[[0,2,1],[0,3,0],[1,1,0],[1,1,1],[1,2,0],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[3,1,0],[3,1,1],[3,2,0],[4,1,0],[4,1,1],[4,2,0],[5,0,1],[5,1,0],[6,0,0],[6,0,1],[6,1,0],[7,0,0],[7,0,1]]},
    {"id":23,"pieceCount":5,"pieces":[{"shape":"hook4","rot":0,"di":2,"dj":1},{"shape":"bar","rot":2,"di":7,"dj":1},{"shape":"diamond4","rot":5,"di":4,"dj":3},{"shape":"yellow","rot":3,"di":2,"dj":2},{"shape":"green","rot":4,"di":0,"dj":5}],"target":[[0,1,1],[0,2,0],[0,2,1],[0,3,0],[0,3,1],[0,4,0],[1,0,1],[1,1,0],[1,1,1],[1,2,1],[1,3,0],[2,0,0],[2,1,0],[2,1,1],[2,2,0],[3,1,0],[3,1,1],[4,1,0],[4,1,1],[4,2,1],[5,1,0],[5,1,1],[5,2,0],[5,2,1],[5,3,0],[6,1,0]]},
    {"id":24,"pieceCount":5,"pieces":[{"shape":"red","rot":0,"di":2,"dj":5},{"shape":"green","rot":0,"di":1,"dj":6},{"shape":"hook4","rot":3,"di":2,"dj":6},{"shape":"tri3","rot":5,"di":2,"dj":4},{"shape":"bar","rot":4,"di":2,"dj":4}],"target":[[0,5,1],[1,4,1],[1,5,0],[1,5,1],[1,6,0],[1,6,1],[1,7,0],[1,7,1],[2,2,1],[2,3,0],[2,3,1],[2,4,1],[2,5,0],[2,5,1],[2,6,0],[2,6,1],[3,1,1],[3,2,0],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[4,0,1],[4,1,0]]},
    {"id":25,"pieceCount":5,"pieces":[{"shape":"hook4","rot":4,"di":6,"dj":2},{"shape":"green","rot":1,"di":6,"dj":0},{"shape":"blue","rot":0,"di":1,"dj":0},{"shape":"tri3","rot":2,"di":5,"dj":4},{"shape":"bar","rot":4,"di":0,"dj":5}],"target":[[0,3,1],[0,4,0],[1,2,1],[1,3,0],[2,1,1],[2,2,0],[2,2,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[4,1,1],[4,2,0],[4,4,0],[5,0,1],[5,1,0],[5,1,1],[5,2,0],[6,0,0],[6,0,1],[6,1,0],[7,0,0]]},
    {"id":26,"pieceCount":5,"pieces":[{"shape":"blue","rot":1,"di":5,"dj":-1},{"shape":"green","rot":0,"di":2,"dj":1},{"shape":"red","rot":3,"di":5,"dj":3},{"shape":"bar","rot":0,"di":0,"dj":4},{"shape":"hook4","rot":4,"di":4,"dj":2}],"target":[[0,4,0],[0,4,1],[0,5,0],[0,5,1],[0,6,0],[0,6,1],[1,4,1],[1,5,0],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[3,1,0],[3,1,1],[3,2,1],[3,3,0],[3,3,1],[4,0,0],[4,0,1],[4,1,0],[4,2,0],[4,2,1],[4,3,0],[5,0,0]]},
    {"id":27,"pieceCount":5,"pieces":[{"shape":"yellow","rot":0,"di":2,"dj":2},{"shape":"diamond4","rot":2,"di":6,"dj":1},{"shape":"hook4","rot":3,"di":3,"dj":2},{"shape":"tri3","rot":5,"di":2,"dj":4},{"shape":"red","rot":2,"di":2,"dj":0}],"target":[[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1],[1,3,1],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[3,1,1],[3,2,0],[3,3,0],[3,3,1],[4,0,1],[4,1,0],[4,1,1],[5,1,0]]},
    {"id":28,"pieceCount":5,"pieces":[{"shape":"bar","rot":5,"di":0,"dj":2},{"shape":"blue","rot":3,"di":4,"dj":6},{"shape":"tri3","rot":0,"di":0,"dj":3},{"shape":"green","rot":5,"di":3,"dj":2},{"shape":"yellow","rot":4,"di":6,"dj":3}],"target":[[0,1,1],[0,3,0],[0,3,1],[0,4,0],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[2,1,0],[2,1,1],[2,3,0],[3,1,0],[3,1,1],[4,0,1],[4,1,0],[4,1,1],[5,0,0],[5,1,0],[5,1,1],[6,1,0],[6,1,1],[6,2,0],[7,1,0],[7,1,1]]},
    {"id":29,"pieceCount":5,"pieces":[{"shape":"hook4","rot":2,"di":5,"dj":0},{"shape":"tri3","rot":3,"di":3,"dj":2},{"shape":"bar","rot":5,"di":0,"dj":3},{"shape":"green","rot":2,"di":6,"dj":1},{"shape":"yellow","rot":0,"di":3,"dj":3}],"target":[[0,2,1],[1,2,0],[1,2,1],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,4,1],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[4,0,0],[4,1,0],[4,1,1],[4,2,0],[4,2,1],[4,3,0],[5,1,0]]},
    {"id":30,"pieceCount":5,"pieces":[{"shape":"red","rot":0,"di":1,"dj":1},{"shape":"tri3","rot":2,"di":5,"dj":0},{"shape":"blue","rot":3,"di":4,"dj":6},{"shape":"yellow","rot":4,"di":1,"dj":6},{"shape":"hook4","rot":4,"di":3,"dj":6}],"target":[[0,4,1],[1,0,1],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[2,0,0],[2,0,1],[2,1,0],[2,3,0],[2,4,0],[2,4,1],[3,0,0],[3,0,1],[3,4,0],[3,4,1],[3,5,0],[4,0,0],[4,4,0]]},
    {"id":31,"pieceCount":5,"pieces":[{"shape":"diamond4","rot":0,"di":2,"dj":4},{"shape":"hook4","rot":0,"di":0,"dj":5},{"shape":"yellow","rot":0,"di":1,"dj":3},{"shape":"tri3","rot":2,"di":3,"dj":6},{"shape":"green","rot":4,"di":2,"dj":3}],"target":[[0,4,1],[0,5,0],[0,5,1],[0,6,0],[1,3,0],[1,3,1],[1,4,0],[1,5,0],[1,5,1],[1,6,0],[1,6,1],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,4,0],[2,4,1],[2,5,0],[2,6,0],[3,0,1],[3,1,0]]},
    {"id":32,"pieceCount":5,"pieces":[{"shape":"yellow","rot":4,"di":2,"dj":3},{"shape":"blue","rot":5,"di":0,"dj":3},{"shape":"green","rot":3,"di":6,"dj":3},{"shape":"bar","rot":1,"di":3,"dj":2},{"shape":"tri3","rot":0,"di":0,"dj":3}],"target":[[0,3,0],[0,3,1],[0,4,0],[0,4,1],[0,5,0],[1,1,1],[1,3,1],[1,4,0],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[3,1,0],[3,1,1],[4,0,1],[4,1,0],[4,2,0],[4,2,1],[5,0,0],[5,0,1],[5,1,0],[5,1,1],[5,2,0],[5,2,1],[6,0,0]]},
    {"id":33,"pieceCount":5,"pieces":[{"shape":"green","rot":2,"di":4,"dj":2},{"shape":"tri3","rot":4,"di":0,"dj":6},{"shape":"red","rot":4,"di":1,"dj":3},{"shape":"hook4","rot":1,"di":3,"dj":3},{"shape":"diamond4","rot":4,"di":0,"dj":2}],"target":[[0,0,1],[0,1,0],[0,1,1],[0,2,0],[0,2,1],[0,4,1],[0,5,0],[1,0,0],[1,0,1],[1,1,0],[1,1,1],[1,2,0],[1,2,1],[1,3,1],[1,4,0],[1,4,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[3,2,0]]},
    {"id":34,"pieceCount":5,"pieces":[{"shape":"diamond4","rot":5,"di":4,"dj":5},{"shape":"green","rot":2,"di":6,"dj":3},{"shape":"bar","rot":1,"di":6,"dj":0},{"shape":"hook4","rot":2,"di":4,"dj":5},{"shape":"yellow","rot":0,"di":1,"dj":4}],"target":[[0,5,1],[1,4,0],[1,4,1],[1,5,0],[2,3,1],[2,4,0],[2,5,0],[2,5,1],[2,6,0],[3,2,1],[3,3,0],[3,3,1],[3,4,1],[3,5,0],[4,1,1],[4,2,0],[4,3,0],[4,3,1],[4,4,0],[4,4,1],[5,0,1],[5,1,0],[5,3,0],[5,4,0],[5,4,1],[5,5,0]]},
    {"id":35,"pieceCount":5,"pieces":[{"shape":"red","rot":5,"di":2,"dj":5},{"shape":"green","rot":0,"di":0,"dj":4},{"shape":"yellow","rot":1,"di":4,"dj":1},{"shape":"tri3","rot":2,"di":3,"dj":5},{"shape":"blue","rot":3,"di":5,"dj":4}],"target":[[0,4,0],[0,4,1],[0,5,0],[0,5,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[2,0,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,1],[2,4,0],[2,4,1],[2,5,0],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[4,2,0]]},
    {"id":36,"pieceCount":6,"pieces":[{"shape":"green","rot":0,"di":3,"dj":0},{"shape":"tri3","rot":5,"di":2,"dj":3},{"shape":"hook4","rot":2,"di":6,"dj":1},{"shape":"yellow","rot":5,"di":1,"dj":5},{"shape":"blue","rot":5,"di":-2,"dj":8},{"shape":"diamond4","rot":0,"di":1,"dj":3}],"target":[[0,4,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[2,5,0],[2,5,1],[2,6,0],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,5,0],[3,5,1],[4,0,0],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,5,0],[5,1,0]]},
    {"id":37,"pieceCount":6,"pieces":[{"shape":"yellow","rot":4,"di":4,"dj":4},{"shape":"diamond4","rot":2,"di":7,"dj":1},{"shape":"red","rot":0,"di":2,"dj":2},{"shape":"bar","rot":3,"di":3,"dj":6},{"shape":"tri3","rot":0,"di":3,"dj":3},{"shape":"hook4","rot":5,"di":0,"dj":5}],"target":[[0,4,1],[1,3,1],[1,4,0],[1,4,1],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[2,5,0],[2,5,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[4,2,0],[4,2,1],[4,3,0],[5,0,1],[5,1,0],[5,1,1],[5,2,0],[5,2,1],[6,1,0]]},
    {"id":38,"pieceCount":6,"pieces":[{"shape":"yellow","rot":1,"di":3,"dj":2},{"shape":"diamond4","rot":3,"di":4,"dj":5},{"shape":"blue","rot":4,"di":1,"dj":7},{"shape":"red","rot":2,"di":2,"dj":4},{"shape":"tri3","rot":2,"di":4,"dj":5},{"shape":"hook4","rot":3,"di":4,"dj":7}],"target":[[0,4,1],[0,5,0],[0,5,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[2,2,1],[2,3,0],[2,3,1],[2,5,0],[2,5,1],[2,6,1],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[3,6,0],[3,6,1],[4,0,1],[4,1,0],[4,3,0]]},
    {"id":39,"pieceCount":6,"pieces":[{"shape":"hook4","rot":2,"di":2,"dj":3},{"shape":"yellow","rot":5,"di":1,"dj":4},{"shape":"blue","rot":2,"di":7,"dj":3},{"shape":"green","rot":0,"di":3,"dj":4},{"shape":"tri3","rot":0,"di":1,"dj":6},{"shape":"red","rot":1,"di":3,"dj":0}],"target":[[0,3,0],[0,3,1],[0,4,0],[0,5,1],[1,3,0],[1,3,1],[1,5,0],[1,5,1],[1,6,0],[1,6,1],[1,7,0],[2,0,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[2,5,0],[3,0,0],[3,0,1],[3,1,0],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[4,4,0],[4,4,1]]},
    {"id":40,"pieceCount":6,"pieces":[{"shape":"yellow","rot":2,"di":5,"dj":1},{"shape":"green","rot":0,"di":3,"dj":3},{"shape":"hook4","rot":2,"di":5,"dj":5},{"shape":"red","rot":0,"di":1,"dj":4},{"shape":"tri3","rot":3,"di":3,"dj":6},{"shape":"bar","rot":5,"di":0,"dj":1}],"target":[[0,0,1],[1,0,0],[1,0,1],[1,3,1],[1,4,0],[1,4,1],[2,0,0],[2,0,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[2,5,0],[2,5,1],[3,0,0],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[3,6,0],[4,1,0],[4,3,0],[4,3,1],[4,5,0]]},
    {"id":41,"pieceCount":6,"pieces":[{"shape":"bar","rot":3,"di":3,"dj":5},{"shape":"yellow","rot":1,"di":5,"dj":1},{"shape":"tri3","rot":5,"di":0,"dj":4},{"shape":"blue","rot":3,"di":7,"dj":7},{"shape":"red","rot":4,"di":4,"dj":2},{"shape":"diamond4","rot":1,"di":6,"dj":4}],"target":[[0,3,1],[1,3,0],[1,3,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,0],[2,4,1],[3,0,1],[3,1,0],[3,1,1],[3,2,0],[3,2,1],[4,0,0],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,2,1],[4,3,0],[4,3,1],[4,4,0],[4,4,1],[4,5,0],[4,5,1],[5,2,0],[5,4,0],[5,4,1],[5,5,0]]},
    {"id":42,"pieceCount":6,"pieces":[{"shape":"blue","rot":2,"di":11,"dj":2},{"shape":"red","rot":1,"di":4,"dj":3},{"shape":"bar","rot":2,"di":4,"dj":5},{"shape":"yellow","rot":1,"di":5,"dj":1},{"shape":"hook4","rot":0,"di":2,"dj":6},{"shape":"green","rot":3,"di":7,"dj":2}],"target":[[0,5,1],[1,5,0],[1,5,1],[2,5,0],[2,5,1],[2,6,0],[2,6,1],[2,7,0],[3,2,0],[3,2,1],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,6,0],[4,1,1],[4,2,0],[4,2,1],[4,3,0],[4,3,1],[4,4,0],[4,4,1],[5,1,0],[5,1,1],[5,2,0],[5,4,0],[5,4,1],[6,0,0],[6,0,1],[6,1,0],[6,1,1],[6,3,1],[6,4,0]]},
    {"id":43,"pieceCount":6,"pieces":[{"shape":"bar","rot":4,"di":3,"dj":5},{"shape":"tri3","rot":1,"di":4,"dj":2},{"shape":"yellow","rot":3,"di":2,"dj":6},{"shape":"hook4","rot":0,"di":6,"dj":0},{"shape":"diamond4","rot":2,"di":8,"dj":2},{"shape":"blue","rot":1,"di":4,"dj":-1}],"target":[[0,4,1],[0,5,0],[0,5,1],[0,6,0],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[2,3,1],[2,4,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[4,2,1],[4,3,0],[5,1,1],[5,2,0],[6,0,0],[6,0,1],[6,1,0],[6,1,1],[6,2,0],[6,2,1],[7,0,0],[7,2,0]]},
    {"id":44,"pieceCount":6,"pieces":[{"shape":"tri3","rot":2,"di":6,"dj":4},{"shape":"bar","rot":0,"di":3,"dj":2},{"shape":"blue","rot":1,"di":5,"dj":-2},{"shape":"yellow","rot":3,"di":6,"dj":2},{"shape":"red","rot":0,"di":0,"dj":3},{"shape":"green","rot":5,"di":0,"dj":6}],"target":[[0,2,1],[0,3,0],[0,3,1],[0,5,1],[1,2,0],[1,2,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[2,2,0],[2,2,1],[2,3,0],[2,4,0],[2,5,0],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[4,1,1],[4,2,0],[4,4,0],[4,4,1],[5,0,1],[5,1,0],[5,1,1],[5,4,0],[6,0,0]]},
    {"id":45,"pieceCount":6,"pieces":[{"shape":"yellow","rot":2,"di":2,"dj":2},{"shape":"hook4","rot":0,"di":1,"dj":3},{"shape":"tri3","rot":5,"di":2,"dj":4},{"shape":"green","rot":0,"di":4,"dj":2},{"shape":"blue","rot":3,"di":7,"dj":8},{"shape":"bar","rot":3,"di":7,"dj":3}],"target":[[0,1,1],[0,2,0],[0,2,1],[0,3,0],[0,3,1],[1,2,0],[1,3,0],[1,3,1],[1,4,0],[2,3,0],[2,3,1],[3,3,0],[3,3,1],[4,2,0],[4,2,1],[4,3,0],[4,3,1],[4,4,0],[4,4,1],[4,5,0],[4,5,1],[5,2,0],[5,2,1],[5,5,0],[6,0,0],[6,0,1],[6,1,0],[6,1,1],[6,2,0],[6,2,1]]},
    {"id":46,"pieceCount":6,"pieces":[{"shape":"red","rot":3,"di":3,"dj":2},{"shape":"blue","rot":0,"di":1,"dj":0},{"shape":"green","rot":3,"di":5,"dj":5},{"shape":"diamond4","rot":0,"di":2,"dj":4},{"shape":"yellow","rot":5,"di":3,"dj":2},{"shape":"hook4","rot":5,"di":0,"dj":5}],"target":[[0,4,1],[1,1,1],[1,2,0],[1,2,1],[1,3,1],[1,4,0],[1,4,1],[1,5,1],[2,1,0],[2,1,1],[2,2,0],[2,2,1],[2,4,0],[2,4,1],[2,5,0],[3,1,1],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[4,0,0],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,3,0],[4,3,1],[4,4,0],[4,4,1]]},
    {"id":47,"pieceCount":6,"pieces":[{"shape":"green","rot":0,"di":2,"dj":6},{"shape":"bar","rot":3,"di":4,"dj":6},{"shape":"blue","rot":2,"di":7,"dj":2},{"shape":"hook4","rot":1,"di":5,"dj":1},{"shape":"diamond4","rot":2,"di":5,"dj":1},{"shape":"tri3","rot":5,"di":1,"dj":6}],"target":[[0,4,1],[1,4,0],[1,4,1],[1,5,1],[2,3,1],[2,4,0],[2,5,0],[2,5,1],[2,6,0],[2,6,1],[2,7,0],[2,7,1],[3,0,1],[3,1,0],[3,1,1],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[3,6,0],[3,6,1],[4,1,0],[4,1,1],[4,2,0],[4,2,1]]},
    {"id":48,"pieceCount":6,"pieces":[{"shape":"diamond4","rot":2,"di":7,"dj":2},{"shape":"tri3","rot":1,"di":6,"dj":0},{"shape":"blue","rot":2,"di":11,"dj":1},{"shape":"bar","rot":1,"di":5,"dj":0},{"shape":"hook4","rot":0,"di":3,"dj":4},{"shape":"red","rot":0,"di":0,"dj":4}],"target":[[0,3,1],[0,4,0],[0,4,1],[1,3,0],[1,3,1],[1,4,0],[2,2,1],[2,3,0],[3,1,1],[3,2,0],[3,4,0],[3,4,1],[3,5,0],[4,0,1],[4,1,0],[4,1,1],[4,3,1],[4,4,0],[5,0,1],[5,1,0],[5,1,1],[5,2,0],[5,2,1],[5,3,0],[5,3,1],[6,2,0],[6,2,1],[6,3,0]]},
    {"id":49,"pieceCount":6,"pieces":[{"shape":"diamond4","rot":1,"di":4,"dj":2},{"shape":"yellow","rot":1,"di":3,"dj":1},{"shape":"tri3","rot":0,"di":3,"dj":0},{"shape":"bar","rot":0,"di":0,"dj":2},{"shape":"hook4","rot":3,"di":4,"dj":5},{"shape":"green","rot":0,"di":2,"dj":5}],"target":[[0,2,0],[0,2,1],[0,3,0],[0,3,1],[0,4,0],[0,4,1],[1,2,0],[1,2,1],[2,1,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1],[2,4,1],[2,5,0],[2,5,1],[2,6,0],[2,6,1],[3,0,0],[3,0,1],[3,1,0],[3,2,0],[3,2,1],[3,3,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1]]},
    {"id":50,"pieceCount":6,"pieces":[{"shape":"red","rot":5,"di":1,"dj":7},{"shape":"blue","rot":0,"di":1,"dj":2},{"shape":"yellow","rot":5,"di":0,"dj":5},{"shape":"hook4","rot":5,"di":3,"dj":4},{"shape":"green","rot":1,"di":5,"dj":0},{"shape":"tri3","rot":2,"di":7,"dj":1}],"target":[[0,4,1],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[1,5,0],[1,5,1],[1,6,0],[1,6,1],[2,4,1],[2,5,0],[2,5,1],[2,6,0],[3,1,1],[3,2,0],[3,3,1],[3,4,0],[3,4,1],[3,5,0],[3,5,1],[4,0,1],[4,1,0],[4,1,1],[4,2,0],[4,2,1],[4,3,0],[4,3,1],[5,1,0],[5,1,1],[6,1,0]]}
  ];

  const shapes = {
    bar: {name: 'Balken', cells: [[0,0,0],[0,0,1],[0,1,0],[0,1,1],[0,2,0],[0,2,1]]},
    blue: {name: 'Bogen', cells: [[1,2,1],[2,2,0],[2,2,1],[2,3,0],[2,3,1]]},
    red: {name: 'Sechseck', cells: [[0,-1,1],[0,0,0],[0,0,1],[1,-1,0],[1,-1,1],[1,0,0]]},
    yellow: {name: 'Zickzack', cells: [[-1,1,1],[0,0,0],[0,0,1],[0,1,0],[1,-1,1],[1,0,0]]},
    green: {name: 'Block', cells: [[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1]]},
    tri3: {name: 'Trapez', cells: [[0,0,0],[0,0,1],[0,1,0]]},
    diamond4: {name: 'Pfeil', cells: [[-1,1,1],[0,0,0],[0,0,1],[0,1,0]]},
    hook4: {name: 'Dreieck', cells: [[0,0,0],[0,0,1],[0,1,0],[1,0,0]]}
  };

  const S = 80, H = Math.sqrt(3) * S / 2;

  function axial(i, j) {
    return {x: S * (i + j / 2), y: H * j};
  }

  function vertices(i, j, t) {
    return t === 0
      ? [[i,j], [i+1,j], [i,j+1]]
      : [[i+1,j], [i,j+1], [i+1,j+1]];
  }

  function rotateXY(x, y, n) {
    const angle = n * Math.PI / 3;
    const c = Math.cos(angle), s = Math.sin(angle);
    return {x: x*c - y*s, y: x*s + y*c};
  }

  // Eine 60°-Drehung tauscht die beiden Dreieckslagen. Ganzzahlige
  // Gitterkoordinaten halten das Einrasten frei von Rundungsfehlern.
  function transformedCells(cells, rot, di = 0, dj = 0) {
    const turns = (rot % 6 + 6) % 6;
    return cells.map(([i, j, t]) => {
      for (let k = 0; k < turns; k++) {
        [i, j, t] = [-j - 1, i + j + t, 1 - t];
      }
      return [i + di, j + dj, t];
    });
  }

  function makePiece(goal, index) {
    const {cells, name} = shapes[goal.shape];
    let x = 0, y = 0;
    for (const [i, j, t] of cells) {
      const offset = (1 + t) / 3;
      const center = axial(i + offset, j + offset);
      x += center.x;
      y += center.y;
    }
    return {
      index, shapeId: goal.shape, name, cells, goal,
      cx: x / cells.length, cy: y / cells.length
    };
  }

  function boundsOf(target) {
    const points = target.flatMap(cell => vertices(...cell).map(v => axial(...v)));
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return {x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y};
  }

  function build(n) {
    if (!Number.isInteger(n) || !levels[n - 1]) throw new RangeError('Ungültiges Level');
    const level = levels[n - 1], target = level.target;
    const pieces = level.pieces.map(makePiece);
    const bits = target.map((_, i) => 1n << BigInt(i));
    const bitByCell = new Map(target.map((cell, i) => [cell.join(','), bits[i]]));
    const byCell = target.map(() => []);
    const placements = pieces.map(piece => {
      const result = [], seen = new Set();
      for (let rot = 0; rot < 6; rot++) {
        const rotated = transformedCells(piece.cells, rot);
        const [i0, j0, t0] = rotated[0];
        const offset = rotateXY(piece.cx, piece.cy, rot);
        // Das erste Dreieck muss auf einem gleich ausgerichteten Zielfeld liegen.
        for (const [i, j, t] of target) {
          if (t !== t0) continue;
          const di = i - i0, dj = j - j0;
          const cells = rotated.map(([u, v, f]) => [u + di, v + dj, f]);
          let mask = 0n;
          for (const cell of cells) {
            const bit = bitByCell.get(cell.join(','));
            if (!bit) { mask = 0n; break; }
            mask |= bit;
          }
          if (!mask) continue;
          const origin = axial(di, dj);
          const option = {
            index: piece.index, rot, di, dj, mask, cells,
            cx: origin.x + offset.x, cy: origin.y + offset.y
          };
          result.push(option);
          // Beim Ziehen und Laden sind alle Drehungen erlaubt. Die Suche
          // berücksichtigt deckungsgleiche Drehungen nur einmal.
          if (seen.has(mask)) continue;
          seen.add(mask);
          for (let k = 0; k < bits.length; k++) {
            if (mask & bits[k]) byCell[k].push(option);
          }
        }
      }
      return result;
    });
    return {target, pieces, placements, bounds: boundsOf(target), bits, byCell};
  }

  function solve(board, locked = []) {
    const {bits, pieces, byCell, placements} = board;
    const full = (1n << BigInt(bits.length)) - 1n;
    const answer = Array(pieces.length).fill(null);
    let occupied = 0n;
    for (const fixed of locked) {
      if (!fixed || answer[fixed.index]) return null;
      const opt = placements[fixed.index]?.find(p =>
        p.rot === fixed.rot && p.di === fixed.di && p.dj === fixed.dj);
      if (!opt || (opt.mask & occupied)) return null;
      answer[opt.index] = opt;
      occupied |= opt.mask;
    }

    function search(mask) {
      if (mask === full) return answer.every(Boolean) ? answer.slice() : null;
      // Das am stärksten eingeschränkte freie Feld zuerst füllen.
      let choices = null;
      for (let k = 0; k < bits.length; k++) {
        if (mask & bits[k]) continue;
        const valid = byCell[k].filter(p => !answer[p.index] && !(mask & p.mask));
        if (!valid.length) return null;
        if (!choices || valid.length < choices.length) choices = valid;
        if (choices.length === 1) break;
      }
      for (const opt of choices) {
        answer[opt.index] = opt;
        const result = search(mask | opt.mask);
        if (result) return result;
        answer[opt.index] = null;
      }
      return null;
    }
    return search(occupied);
  }

  function hint(board, locked = []) {
    // Möglichst viele gesetzte Steine erhalten, auch bei mehreren Lösungen.
    const count = locked.length;
    for (let keep = count; keep >= 0; keep--) {
      for (let subset = 0; subset < 1 << count; subset++) {
        const retained = locked.filter((_, i) => subset & (1 << i));
        if (retained.length !== keep) continue;
        const solution = solve(board, retained);
        if (solution) {
          const wrong = locked.filter(opt => solution[opt.index].mask !== opt.mask);
          return {solution, wrong};
        }
      }
    }
    return null;
  }

  window.TriangleLogic = {
    levels, shapes, S, H, vertices, axial, rotateXY, transformedCells, build, solve, hint
  };
})();
