package com.felicitasmundi.felicitas

import android.content.Context
import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.Looper

/**
 * Dove esce il suono della diretta (28-29/12, Gab: «è come se la diretta dal telefono stesse senza vivavoce, ma telefono normale»).
 * A microfono aperto il WebView passa in modo comunicazione e il suono può finire nella capsula.
 * La pagina chiama Ponte.altoparlante(true/false) e riceve dove esce davvero: "altoparlante", "telefono" o "cuffie".
 * Con cuffie (filo, USB, Bluetooth) attaccate vincono le cuffie; staccate, torna la scelta della persona.
 */
object Uscita {
    private var voluta: Boolean? = null
    private var guardia: AudioDeviceCallback? = null

    private val CUFFIE = setOf(
        AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
        AudioDeviceInfo.TYPE_USB_HEADSET, AudioDeviceInfo.TYPE_BLUETOOTH_SCO,
        AudioDeviceInfo.TYPE_BLUETOOTH_A2DP, 26 /* TYPE_BLE_HEADSET */, 27 /* TYPE_BLE_SPEAKER */
    )

    private fun am(c: Context) = c.applicationContext.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    private fun conCuffie(a: AudioManager): Boolean =
        a.getDevices(AudioManager.GET_DEVICES_OUTPUTS).any { it.type in CUFFIE && it.type != AudioDeviceInfo.TYPE_BLUETOOTH_A2DP } // cassa solo musica: non porta la diretta

    @Synchronized
    fun scegli(c: Context, altoparlante: Boolean): String {
        voluta = altoparlante
        sorveglia(c)
        return applica(am(c))
    }

    private fun applica(a: AudioManager): String {
        val alto = voluta ?: return "telefono"
        if (Build.VERSION.SDK_INT >= 31) {
            val ci = a.availableCommunicationDevices
            val cuffia = ci.firstOrNull { it.type in CUFFIE }
            if (cuffia != null && a.setCommunicationDevice(cuffia)) return "cuffie"
            // una cassa Bluetooth solo per la musica non è tra queste: in diretta il suono non ci passa, vale la scelta
            val tipo = if (alto) AudioDeviceInfo.TYPE_BUILTIN_SPEAKER else AudioDeviceInfo.TYPE_BUILTIN_EARPIECE
            val d = ci.firstOrNull { it.type == tipo }
            // il cambio arriva con un attimo di ritardo: se il telefono lo accetta, la risposta è la scelta, non l'uscita di prima
            if (d != null && a.setCommunicationDevice(d)) return if (alto) "altoparlante" else "telefono"
            return if (a.communicationDevice?.type == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER) "altoparlante" else "telefono"
        }
        @Suppress("DEPRECATION")
        run {
            if (conCuffie(a)) { a.isSpeakerphoneOn = false; return "cuffie" }
            a.isSpeakerphoneOn = alto
            return if (a.isSpeakerphoneOn) "altoparlante" else "telefono"
        }
    }

    /** cuffie attaccate o staccate durante la diretta: si rimette la scelta */
    private fun sorveglia(c: Context) {
        if (guardia != null) return
        val a = am(c)
        val g = object : AudioDeviceCallback() {
            override fun onAudioDevicesAdded(d: Array<out AudioDeviceInfo>) { synchronized(this@Uscita) { if (voluta != null) applica(a) } }
            override fun onAudioDevicesRemoved(d: Array<out AudioDeviceInfo>) { synchronized(this@Uscita) { if (voluta != null) applica(a) } }
        }
        guardia = g
        a.registerAudioDeviceCallback(g, Handler(Looper.getMainLooper()))
    }

    /** fuori dalla diretta il telefono torna com'era */
    @Synchronized
    fun lascia(c: Context) {
        val a = am(c)
        guardia?.let { a.unregisterAudioDeviceCallback(it) }
        guardia = null
        if (voluta == null) return
        voluta = null
        if (Build.VERSION.SDK_INT >= 31) a.clearCommunicationDevice()
        else @Suppress("DEPRECATION") run { a.isSpeakerphoneOn = false }
    }
}
