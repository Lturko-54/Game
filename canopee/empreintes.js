// écrit par outils/preparer.py : les fichiers changés depuis leur première mise en ligne
export const EMP = {"mod/bac.bin":"3ee9370b","mod/bac_l.webp":"559615a3","mod/planque.bin":"f37b53fd","mod/planque.json":"843b725b","mod/planque_a.webp":"581f9ba7","mod/planque_l.webp":"a21409f2","mod/planque_p.webp":"8873c071","mod/planque_v.webp":"2acb8e55"};
/** à ajouter à l'adresse d'un fichier de mod/, voix/ ou son/ */
export const h = f => EMP[f] ? '?h=' + EMP[f] : '';
