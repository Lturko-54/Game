// écrit par outils/preparer.py : les fichiers changés depuis leur première mise en ligne
export const EMP = {"mod/bac.bin":"80d52923","mod/bac.json":"3dd7c4fb","mod/bac_a.webp":"830c65c1","mod/bac_l.webp":"ac67e4d0","mod/bac_p.webp":"ad0d98d0","mod/nav_bac.bin":"cd1518c7","mod/par_bac.bin":"574ca7ca","mod/planque.bin":"0a3518e1","mod/planque.json":"094c9632","mod/planque_a.webp":"0d46e6fd","mod/planque_l.webp":"3a86ea93","mod/planque_p.webp":"080bd3d3","mod/sol_bac.bin":"0caa0f78","mod/zom_bac.bin":"e7b4499c"};
/** à ajouter à l'adresse d'un fichier de mod/, voix/ ou son/ */
export const h = f => EMP[f] ? '?h=' + EMP[f] : '';
