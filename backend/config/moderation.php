<?php

return [

    /*
    | Nombre de detections de contact en echange sur la fenetre glissante
    | qui entrainent la restriction automatique du compte.
    */
    'strikes_threshold' => (int) env('CONTACT_STRIKES_THRESHOLD', 3),
    'strikes_window_days' => (int) env('CONTACT_STRIKES_WINDOW_DAYS', 7),

    /*
    | Longueur du code de remise a usage unique (chiffres).
    */
    'handover_code_length' => (int) env('HANDOVER_CODE_LENGTH', 6),

];
